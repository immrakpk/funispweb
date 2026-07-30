import { CATALOG_URL, validateCatalog } from "./catalog.js";
import { element, query, replaceChildren } from "./utils.js";

export function formatValidationReport(result) {
  const gameCount = result.games?.length ?? 0;
  const errorCount = result.errors?.length ?? 0;
  const warningCount = result.warnings?.length ?? 0;
  return `${gameCount} ${gameCount === 1 ? "game" : "games"} · ${errorCount} ${
    errorCount === 1 ? "error" : "errors"
  } · ${warningCount} ${warningCount === 1 ? "warning" : "warnings"}`;
}

async function verifyBrowserAssets(games) {
  const paths = [
    ...new Set(
      games.flatMap((game) => [
        game.coverImage,
        game.heroImage,
        game.thumbnailImage,
        ...(game.gallery || []).map((item) => item.src),
      ]),
    ),
  ];
  const checks = await Promise.all(
    paths.map(async (path) => {
      try {
        const response = await fetch(path, { method: "HEAD" });
        return response.ok ? null : `Asset returned HTTP ${response.status}: ${path}`;
      } catch {
        return `Asset could not be reached: ${path}`;
      }
    }),
  );
  return checks.filter(Boolean);
}

export async function runCatalogPreflight({
  url = CATALOG_URL,
  checkAssets = true,
} = {}) {
  let response;
  try {
    response = await fetch(url, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
  } catch (error) {
    return {
      valid: false,
      games: [],
      errors: [`Catalog request failed: ${error.message}`],
      warnings: [],
    };
  }
  if (!response.ok) {
    return {
      valid: false,
      games: [],
      errors: [`Catalog request returned HTTP ${response.status}.`],
      warnings: [],
    };
  }

  let payload;
  try {
    payload = await response.json();
  } catch (error) {
    return {
      valid: false,
      games: [],
      errors: [`Catalog JSON could not be parsed: ${error.message}`],
      warnings: [],
    };
  }

  const result = validateCatalog(payload);
  if (checkAssets && result.games.length) {
    const assetErrors = await verifyBrowserAssets(result.games);
    result.errors.push(...assetErrors);
    result.valid = result.errors.length === 0;
  }
  return result;
}

function reportItem(message, type) {
  return element("li", {
    className: `validator-result validator-result--${type}`,
    dataset: { state: type === "success" ? "pass" : type },
  }, [
    element("span", { text: message }),
  ]);
}

export function initValidatorPage() {
  const root = query("[data-validator-root]");
  const button = query("[data-run-validation]", root);
  const summary = query("[data-validator-summary]", root);
  const results = query("[data-validator-results]", root);
  if (!root || !button || !summary || !results) return;

  button.addEventListener("click", async () => {
    button.disabled = true;
    button.textContent = "Running preflight…";
    summary.dataset.state = "loading";
    replaceChildren(summary, [
      element("span", {
        className: "signal-loader__core",
        attrs: { "aria-hidden": "true" },
      }),
      element("div", {}, [
        element("strong", { text: "Scanning catalog signal" }),
        element("p", { text: "Checking records and referenced artwork…" }),
      ]),
    ]);
    replaceChildren(results);

    const result = await runCatalogPreflight();
    const diagnostics = [
      ...(result.valid
        ? [
            reportItem(
              "Catalog structure, unique identifiers, controlled values, artwork descriptions, and paths passed.",
              "success",
            ),
          ]
        : []),
      ...result.errors.map((message) => reportItem(message, "error")),
      ...result.warnings.map((message) => reportItem(message, "warning")),
    ];
    if (!diagnostics.length) {
      diagnostics.push(reportItem("No catalog records are currently present.", "warning"));
    }
    replaceChildren(results, diagnostics);

    summary.dataset.state = result.valid ? "success" : "error";
    replaceChildren(
      summary,
      element("span", {
        className: "validator-summary__icon",
        text: result.valid ? "✓" : "×",
        attrs: { "aria-hidden": "true" },
      }),
      element("div", {}, [
        element("strong", {
          text: result.valid ? "Catalog preflight passed" : "Catalog preflight failed",
        }),
        element("p", { text: formatValidationReport(result) }),
      ]),
    );
    button.disabled = false;
    button.textContent = "Run catalog preflight again";
  });
}
