import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { validateCatalog } from "../js/catalog.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const catalogPath = path.join(root, "data/games.json");

try {
  const payload = JSON.parse(await readFile(catalogPath, "utf8"));
  const result = validateCatalog(payload);
  const assetErrors = [];
  for (const game of result.games) {
    const paths = [
      game.coverImage,
      game.heroImage,
      game.thumbnailImage,
      ...(game.gallery || []).map((item) => item.src),
    ];
    for (const assetPath of paths) {
      try {
        await access(path.join(root, assetPath));
      } catch {
        assetErrors.push(`Missing asset: ${assetPath} (${game.slug})`);
      }
    }
  }
  result.errors.push(...assetErrors);
  result.valid = result.errors.length === 0;

  for (const warning of result.warnings) console.warn(`warning: ${warning}`);
  for (const error of result.errors) console.error(`error: ${error}`);
  console.log(
    `${result.games.length} games checked; ${result.errors.length} errors; ${result.warnings.length} warnings.`,
  );
  if (!result.valid) process.exitCode = 1;
} catch (error) {
  console.error(`Catalog validation could not run: ${error.message}`);
  process.exitCode = 1;
}
