import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  REQUIRED_GAME_FIELDS,
  validateCatalog,
  validateGame,
} from "../js/catalog.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function escapeXml(value) {
  return String(value).replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "\"": "&quot;",
        "'": "&apos;",
      })[character],
  );
}

function validGame(overrides = {}) {
  return {
    id: "signal-orchard",
    slug: "signal-orchard",
    title: "Signal Orchard",
    tagline: "Grow a language the stars can hear.",
    shortDescription: "A meditative systems puzzle about tuning alien fruit.",
    description:
      "Plant resonant seeds, route their harmonics, and decode visitors from deep space.",
    developer: "North Loop Collective",
    publisher: "FunISP",
    genres: ["Puzzle", "Simulation"],
    platforms: ["Windows"],
    playerModes: ["Single Player"],
    status: "Coming Soon",
    featured: true,
    priority: 8,
    coverImage: "images/games/signal-orchard/cover.svg",
    coverImageAlt:
      "Signal Orchard cover art with a gardener tending radiant plants beneath a radio dish.",
    heroImage: "images/games/signal-orchard/hero.svg",
    heroImageAlt:
      "Wide Signal Orchard artwork with a radio garden broadcasting toward a field of stars.",
    thumbnailImage: "images/games/signal-orchard/card.svg",
    thumbnailImageAlt:
      "Signal Orchard card art showing a gardener beside constellation-shaped flowers.",
    accentColor: "#34f5ff",
    secondaryColor: "#8e5cff",
    tags: ["Atmospheric", "Systems"],
    features: ["Harmonic plant networks"],
    ...overrides,
  };
}

test("every documented required field is enforced", () => {
  for (const field of REQUIRED_GAME_FIELDS) {
    const candidate = validGame();
    delete candidate[field];
    const result = validateGame(candidate);
    assert.equal(result.valid, false, `expected ${field} to be required`);
  }
});

test("missing and malformed optional fields are safely normalized", () => {
  const result = validateGame(
    validGame({
      releaseDate: "not-a-date",
      gallery: null,
      trailerUrl: "javascript:alert(1)",
      storeLinks: [{ label: "Store", url: "javascript:alert(1)" }],
    }),
  );
  assert.equal(result.valid, true);
  assert.equal(result.game.releaseDate, "");
  assert.deepEqual(result.game.gallery, []);
  assert.equal(result.game.trailerUrl, "");
  assert.deepEqual(result.game.storeLinks, []);
  assert.ok(result.warnings.length >= 3);
});

test("gallery records keep their path, alt text, and visible caption together", () => {
  const result = validateGame(
    validGame({
      gallery: [
        {
          src: "images/games/signal-orchard/gallery-01.svg",
          alt: "  A signal seed opens into a constellation-shaped flower.  ",
          caption: "  A new frequency takes root.  ",
        },
      ],
    }),
  );
  assert.equal(result.valid, true);
  assert.deepEqual(result.game.gallery, [
    {
      src: "images/games/signal-orchard/gallery-01.svg",
      alt: "A signal seed opens into a constellation-shaped flower.",
      caption: "A new frequency takes root.",
    },
  ]);
});

test("gallery paths without descriptive metadata are rejected", () => {
  const legacy = validateGame(
    validGame({
      gallery: ["images/games/signal-orchard/gallery-01.svg"],
    }),
  );
  assert.equal(legacy.valid, false);
  assert.match(legacy.errors.join("\n"), /object with src, alt, and caption/);

  const missingCaption = validateGame(
    validGame({
      gallery: [{
        src: "images/games/signal-orchard/gallery-01.svg",
        alt: "A signal seed opens into a constellation-shaped flower.",
      }],
    }),
  );
  assert.equal(missingCaption.valid, false);
  assert.match(missingCaption.errors.join("\n"), /caption must be a non-empty string/);
});

test("catalog validation detects duplicate IDs and slugs", () => {
  const duplicate = {
    siteVersion: "1.0.0",
    updatedAt: "2026-07-29",
    games: [validGame(), validGame({ title: "A second signal" })],
  };
  const result = validateCatalog(duplicate);
  assert.equal(result.valid, false);
  assert.match(result.errors.join("\n"), /Duplicate game id/);
});

test("production catalog validates and all required local artwork exists", async () => {
  const raw = await readFile(path.join(root, "data/games.json"), "utf8");
  const result = validateCatalog(JSON.parse(raw));
  assert.equal(result.valid, true, result.errors.join("\n"));
  assert.ok(result.games.length >= 20, "catalog should contain at least 20 games");

  for (const game of result.games) {
    for (const altField of [
      "coverImageAlt",
      "heroImageAlt",
      "thumbnailImageAlt",
    ]) {
      assert.ok(
        game[altField].length >= 40,
        `${game.slug}.${altField} should describe the artwork`,
      );
      assert.doesNotMatch(
        game[altField],
        /^(artwork|image|cover) (for|of)\b/i,
        `${game.slug}.${altField} should not use generic fallback copy`,
      );
    }
    for (const imageField of [
      "coverImage",
      "heroImage",
      "thumbnailImage",
    ]) {
      await assert.doesNotReject(
        access(path.join(root, game[imageField])),
        `${game.slug}.${imageField} should resolve to an existing file`,
      );
    }
    assert.equal(game.gallery.length, 2, `${game.slug} should have two gallery scenes`);
    for (const galleryImage of game.gallery) {
      assert.ok(galleryImage.alt.length >= 40);
      assert.ok(galleryImage.caption.length >= 24);
      assert.doesNotMatch(galleryImage.alt, /gallery image \d+/i);
      await assert.doesNotReject(
        access(path.join(root, galleryImage.src)),
        `${game.slug} gallery image should resolve to an existing file`,
      );
    }

    const generatedSvgDescriptions = [
      [game.thumbnailImage, game.thumbnailImageAlt],
      [game.coverImage, game.coverImageAlt],
      [game.heroImage, game.heroImageAlt],
      ...game.gallery.map((item) => [item.src, item.alt]),
    ];
    for (const [assetPath, description] of generatedSvgDescriptions) {
      if (path.extname(assetPath).toLowerCase() !== ".svg") continue;
      const svg = await readFile(path.join(root, assetPath), "utf8");
      assert.ok(
        svg.includes(`>${escapeXml(description)}</desc>`),
        `${game.slug} generated SVG description should match catalog copy: ${assetPath}`,
      );
    }
  }
});
