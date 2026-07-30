import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const publicPages = [
  "index.html",
  "games.html",
  "game.html",
  "contact.html",
  "privacy.html",
  "404.html",
  "validate.html",
];

test("required GitHub Pages files and public pages exist", async () => {
  await Promise.all(
    [
      ...publicPages,
      "CNAME",
      ".nojekyll",
      "robots.txt",
      "sitemap.xml",
      "manifest.webmanifest",
    ].map((path) => access(join(projectRoot, path))),
  );
  assert.equal((await readFile(join(projectRoot, "CNAME"), "utf8")).trim(), "funisp.com");
});

test("local HTML references resolve inside the repository", async () => {
  const missing = [];

  for (const page of publicPages) {
    const html = await readFile(join(projectRoot, page), "utf8");
    const references = html.matchAll(/\b(?:href|src)="([^"]+)"/g);

    for (const [, reference] of references) {
      if (
        /^(?:[a-z][a-z\d+.-]*:|#)/i.test(reference) ||
        reference.startsWith("//")
      ) {
        continue;
      }
      const pathname = reference.split(/[?#]/, 1)[0];
      if (!pathname) continue;
      const target = pathname.startsWith("/")
        ? join(projectRoot, pathname.slice(1))
        : resolve(projectRoot, pathname);
      try {
        await access(target);
      } catch {
        missing.push(`${page}: ${reference}`);
      }
    }
  }

  assert.deepEqual(missing, []);
});

test("the custom 404 establishes its deployment base before relative resources", async () => {
  const html = await readFile(join(projectRoot, "404.html"), "utf8");
  const basePosition = html.indexOf("const basePath");
  const bodyPosition = html.indexOf("<body");

  assert.ok(basePosition > -1, "404.html must establish a deployment base");
  assert.ok(
    basePosition < bodyPosition,
    "the base bootstrap must run before the document body",
  );
  assert.match(html, /location\.hostname\.endsWith\("\.github\.io"\)/);
  assert.match(html, /location\.pathname\.split\("\/"\)/);
  assert.match(html, /document\.head\.append\(base\)/);
  assert.match(html, /appScript\.src = "js\/app\.js"/);
  assert.match(html, /href="\/index\.html" data-base-href="index\.html"/);
  assert.match(html, /querySelectorAll\("\[data-base-href\]"\)/);
  assert.match(html, /<noscript>[\s\S]+recovery display is running in basic mode/i);
  assert.match(html, /<noscript>[\s\S]+href="\/css\/reset\.css"/i);
  assert.equal(
    /<(?:img|script)\b[^>]*\ssrc="(?:images|css|js)\//.test(html),
    false,
    "fetching body assets must be deferred until the runtime base is known",
  );
  assert.equal(
    /\blink\b[^>]+\bhref="(?:images|css|js)\//.test(html),
    false,
    "fetching head assets must be created after the runtime base is known",
  );
});
