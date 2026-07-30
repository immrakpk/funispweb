import {
  SUPPORT_EMAIL,
  createImage,
  element,
  formatDate,
  gameDetailUrl,
  replaceChildren,
  safeAssetPath,
  safeExternalUrl,
  normalizeText,
} from "./utils.js";

export const CATALOG_URL = new URL("../data/games.json", import.meta.url);

export const GAME_STATUSES = Object.freeze([
  "Concept",
  "In Development",
  "Announced",
  "Coming Soon",
  "Early Access",
  "Released",
  "On Hold",
  "Legacy",
]);

export const REQUIRED_GAME_FIELDS = Object.freeze([
  "id",
  "slug",
  "title",
  "tagline",
  "shortDescription",
  "description",
  "developer",
  "publisher",
  "genres",
  "platforms",
  "playerModes",
  "status",
  "featured",
  "priority",
  "coverImage",
  "coverImageAlt",
  "heroImage",
  "heroImageAlt",
  "thumbnailImage",
  "thumbnailImageAlt",
  "accentColor",
  "secondaryColor",
  "tags",
  "features",
]);

const REQUIRED_STRINGS = [
  "id",
  "slug",
  "title",
  "tagline",
  "shortDescription",
  "description",
  "developer",
  "publisher",
  "status",
  "coverImage",
  "coverImageAlt",
  "heroImage",
  "heroImageAlt",
  "thumbnailImage",
  "thumbnailImageAlt",
  "accentColor",
  "secondaryColor",
];

const REQUIRED_ARRAYS = [
  "genres",
  "platforms",
  "playerModes",
  "tags",
  "features",
];

const OPTIONAL_STRING_FIELDS = [
  "releaseDate",
  "announcementDate",
  "trailerUrl",
  "websiteUrl",
  "ageRating",
  "downloadUrl",
];

const OPTIONAL_ARRAY_FIELDS = [
  "accessibility",
  "awards",
  "pressQuotes",
  "socialLinks",
];

export class CatalogError extends Error {
  constructor(message, code = "CATALOG_ERROR", details = []) {
    super(message);
    this.name = "CatalogError";
    this.code = code;
    this.details = details;
  }
}

function cleanString(value) {
  return typeof value === "string" ? value.trim() : "";
}

function cleanStringArray(value) {
  const seen = new Set();
  return (Array.isArray(value) ? value : []).flatMap((item) => {
    if (typeof item !== "string" || !item.trim()) return [];
    const cleaned = item.trim();
    const key = normalizeText(cleaned);
    if (seen.has(key)) return [];
    seen.add(key);
    return [cleaned];
  });
}

function isValidColor(value) {
  return (
    typeof value === "string" &&
    (/^#[\da-f]{6}$/i.test(value.trim()) ||
      /^#[\da-f]{3}$/i.test(value.trim()))
  );
}

function normalizeCatalogImagePath(value) {
  const path = safeAssetPath(value);
  return path.startsWith("images/") ? path : "";
}

function validateGallery(value, errors, label) {
  if (value === undefined || value === null) return;
  if (!Array.isArray(value)) {
    errors.push(`${label}.gallery must be an array when provided.`);
    return;
  }

  value.forEach((item, galleryIndex) => {
    const itemLabel = `${label}.gallery[${galleryIndex}]`;
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      errors.push(`${itemLabel} must be an object with src, alt, and caption.`);
      return;
    }
    for (const field of ["src", "alt", "caption"]) {
      if (!cleanString(item[field])) {
        errors.push(`${itemLabel}.${field} must be a non-empty string.`);
      }
    }
    const originalPath = cleanString(item.src);
    const normalizedPath = normalizeCatalogImagePath(originalPath);
    if (originalPath && (!normalizedPath || normalizedPath !== originalPath)) {
      errors.push(
        `${itemLabel}.src must be a repository-relative path under images/.`,
      );
    }
  });
}

function normalizeGallery(value) {
  const seen = new Set();
  return (Array.isArray(value) ? value : []).flatMap((item) => {
    const src = normalizeCatalogImagePath(item.src);
    if (seen.has(src)) return [];
    seen.add(src);
    return [{
      src,
      alt: cleanString(item.alt),
      caption: cleanString(item.caption),
    }];
  });
}

function normalizeStoreLinks(value, warnings, label) {
  if (!Array.isArray(value)) {
    if (value !== undefined && value !== null) {
      warnings.push(`${label}.storeLinks must be an array; it was ignored.`);
    }
    return [];
  }

  return value.flatMap((link, index) => {
    if (!link || typeof link !== "object") {
      warnings.push(`${label}.storeLinks[${index}] is not an object; it was ignored.`);
      return [];
    }
    const url = safeExternalUrl(link.url);
    const name = cleanString(link.label || link.name || link.store || link.platform);
    if (!url || !name) {
      warnings.push(
        `${label}.storeLinks[${index}] needs a label and an HTTP(S) URL; it was ignored.`,
      );
      return [];
    }
    return [{ label: name, url, platform: cleanString(link.platform) }];
  });
}

function normalizeOptionalUrls(game, warnings, label) {
  for (const field of ["trailerUrl", "websiteUrl", "downloadUrl"]) {
    const value = cleanString(game[field]);
    if (!value) {
      game[field] = "";
      continue;
    }
    const safeUrl = safeExternalUrl(value);
    if (!safeUrl) {
      warnings.push(`${label}.${field} is not a safe HTTP(S) URL; it was ignored.`);
    }
    game[field] = safeUrl;
  }
}

export function validateGame(input, index = 0) {
  const errors = [];
  const warnings = [];
  const label = `games[${index}]`;

  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return {
      valid: false,
      game: null,
      errors: [`${label} must be an object.`],
      warnings,
    };
  }

  for (const field of REQUIRED_STRINGS) {
    if (!cleanString(input[field])) {
      errors.push(`${label}.${field} must be a non-empty string.`);
    }
  }
  for (const field of REQUIRED_ARRAYS) {
    if (!Array.isArray(input[field])) {
      errors.push(`${label}.${field} must be an array.`);
    } else if (input[field].some((item) => typeof item !== "string")) {
      errors.push(`${label}.${field} may contain strings only.`);
    }
  }
  if (typeof input.featured !== "boolean") {
    errors.push(`${label}.featured must be a boolean.`);
  }
  if (typeof input.priority !== "number" || !Number.isFinite(input.priority)) {
    errors.push(`${label}.priority must be a finite number.`);
  }
  if (cleanString(input.slug) && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input.slug)) {
    errors.push(`${label}.slug must use lowercase kebab-case.`);
  }
  if (cleanString(input.status) && !GAME_STATUSES.includes(input.status.trim())) {
    errors.push(
      `${label}.status must be one of: ${GAME_STATUSES.join(", ")}.`,
    );
  }
  for (const field of ["accentColor", "secondaryColor"]) {
    if (cleanString(input[field]) && !isValidColor(input[field])) {
      errors.push(`${label}.${field} must be a 3- or 6-digit hex color.`);
    }
  }
  for (const field of ["coverImage", "heroImage", "thumbnailImage"]) {
    const originalPath = cleanString(input[field]);
    const normalizedPath = normalizeCatalogImagePath(originalPath);
    if (
      originalPath &&
      (!normalizedPath || normalizedPath !== originalPath)
    ) {
      errors.push(
        `${label}.${field} must be a repository-relative path under images/.`,
      );
    }
  }
  validateGallery(input.gallery, errors, label);

  if (errors.length) {
    return { valid: false, game: null, errors, warnings };
  }

  const game = { ...input };
  for (const field of REQUIRED_STRINGS) game[field] = cleanString(game[field]);
  for (const field of REQUIRED_ARRAYS) game[field] = cleanStringArray(game[field]);
  for (const field of OPTIONAL_STRING_FIELDS) {
    if (
      game[field] !== undefined &&
      game[field] !== null &&
      typeof game[field] !== "string"
    ) {
      warnings.push(`${label}.${field} must be a string or null; it was ignored.`);
    }
    game[field] = cleanString(game[field]);
  }
  for (const field of OPTIONAL_ARRAY_FIELDS) {
    if (
      game[field] !== undefined &&
      game[field] !== null &&
      !Array.isArray(game[field])
    ) {
      warnings.push(`${label}.${field} must be an array; it was ignored.`);
    }
    if (field === "socialLinks") {
      game.socialLinks = Array.isArray(game.socialLinks) ? game.socialLinks : [];
    } else {
      if (
        Array.isArray(game[field]) &&
        game[field].some((item) => typeof item !== "string")
      ) {
        warnings.push(
          `${label}.${field} may contain strings only; invalid entries were ignored.`,
        );
      }
      game[field] = cleanStringArray(game[field]);
    }
  }

  game.coverImage = normalizeCatalogImagePath(game.coverImage);
  game.heroImage = normalizeCatalogImagePath(game.heroImage);
  game.thumbnailImage = normalizeCatalogImagePath(game.thumbnailImage);
  game.gallery = normalizeGallery(game.gallery);
  game.storeLinks = normalizeStoreLinks(game.storeLinks, warnings, label);
  normalizeOptionalUrls(game, warnings, label);
  if (
    game.systemRequirements !== undefined &&
    game.systemRequirements !== null &&
    typeof game.systemRequirements !== "string" &&
    !Array.isArray(game.systemRequirements) &&
    typeof game.systemRequirements !== "object"
  ) {
    warnings.push(
      `${label}.systemRequirements has an unsupported type; it was ignored.`,
    );
    game.systemRequirements = null;
  }

  if (game.releaseDate && Number.isNaN(new Date(game.releaseDate).getTime())) {
    warnings.push(`${label}.releaseDate is invalid; it was ignored.`);
    game.releaseDate = "";
  }
  if (
    game.announcementDate &&
    Number.isNaN(new Date(game.announcementDate).getTime())
  ) {
    warnings.push(`${label}.announcementDate is invalid; it was ignored.`);
    game.announcementDate = "";
  }

  return { valid: true, game, errors, warnings };
}

export function validateCatalog(input) {
  const errors = [];
  const warnings = [];
  const games = [];

  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return {
      valid: false,
      games,
      errors: ["Catalog root must be an object."],
      warnings,
      siteVersion: "",
      updatedAt: "",
    };
  }

  if (!Array.isArray(input.games)) {
    return {
      valid: false,
      games,
      errors: ["Catalog must contain a games array."],
      warnings,
      siteVersion: cleanString(input.siteVersion),
      updatedAt: cleanString(input.updatedAt),
    };
  }

  const seenIds = new Set();
  const seenSlugs = new Set();
  input.games.forEach((candidate, index) => {
    const result = validateGame(candidate, index);
    errors.push(...result.errors);
    warnings.push(...result.warnings);
    if (!result.valid) return;

    if (seenIds.has(result.game.id)) {
      errors.push(`Duplicate game id "${result.game.id}" at games[${index}].`);
      return;
    }
    if (seenSlugs.has(result.game.slug)) {
      errors.push(`Duplicate game slug "${result.game.slug}" at games[${index}].`);
      return;
    }
    seenIds.add(result.game.id);
    seenSlugs.add(result.game.slug);
    games.push(result.game);
  });

  if (!input.games.length) warnings.push("The catalog contains no games.");
  if (!cleanString(input.siteVersion)) {
    warnings.push("siteVersion is missing or empty.");
  }
  if (!cleanString(input.updatedAt)) {
    warnings.push("updatedAt is missing or empty.");
  }

  return {
    valid: errors.length === 0,
    games,
    errors,
    warnings,
    siteVersion: cleanString(input.siteVersion),
    updatedAt: cleanString(input.updatedAt),
  };
}

let catalogPromise;

export async function loadCatalog({
  url = CATALOG_URL,
  fetchImpl = globalThis.fetch,
  forceReload = false,
} = {}) {
  if (typeof fetchImpl !== "function") {
    throw new CatalogError(
      "This browser cannot load the catalog.",
      "FETCH_UNAVAILABLE",
    );
  }

  if (!forceReload && catalogPromise && url === CATALOG_URL) {
    return catalogPromise;
  }

  const request = (async () => {
    let response;
    try {
      response = await fetchImpl(url, { headers: { Accept: "application/json" } });
    } catch (error) {
      throw new CatalogError(
        "The catalog file could not be reached.",
        "NETWORK_ERROR",
        [error?.message].filter(Boolean),
      );
    }

    if (!response?.ok) {
      throw new CatalogError(
        `The catalog request failed with status ${response?.status ?? "unknown"}.`,
        "HTTP_ERROR",
      );
    }

    let payload;
    try {
      payload = await response.json();
    } catch (error) {
      throw new CatalogError(
        "The catalog contains invalid JSON.",
        "INVALID_JSON",
        [error?.message].filter(Boolean),
      );
    }

    const result = validateCatalog(payload);
    if (!result.games.length && (result.errors.length || payload.games?.length)) {
      throw new CatalogError(
        "No usable game records were found in the catalog.",
        "INVALID_CATALOG",
        result.errors,
      );
    }
    return result;
  })();

  if (!forceReload && url === CATALOG_URL) catalogPromise = request;
  try {
    return await request;
  } catch (error) {
    if (!forceReload && url === CATALOG_URL) catalogPromise = null;
    throw error;
  }
}

export function createBadge(label, type = "") {
  const modifiers = String(type)
    .split(/\s+/)
    .filter(Boolean)
    .map((modifier) => `badge--${modifier}`)
    .join(" ");
  return element("span", {
    className: `badge${modifiers ? ` ${modifiers}` : ""}`,
    text: label,
  });
}

export function createStatusBadge(status) {
  return createBadge(
    status,
    `status status-${String(status).toLowerCase().replace(/\s+/g, "-")}`,
  );
}

export function createGameCard(game, { compact = false } = {}) {
  const titleId = `game-${game.slug}-title`;
  const detailUrl = gameDetailUrl(game);
  const card = element("article", {
    className: `game-card${compact ? " game-card--compact" : ""}`,
    attrs: { "aria-labelledby": titleId },
    dataset: { gameId: game.id, gameSlug: game.slug },
  });
  card.style.setProperty("--game-accent", game.accentColor);
  card.style.setProperty("--game-secondary", game.secondaryColor);

  const image = createImage({
    src: game.thumbnailImage,
    alt: game.thumbnailImageAlt,
    className: "game-card__image",
    width: 800,
    height: 1000,
  });
  const media = element("div", { className: "game-card__media" }, image);

  const genres = element(
    "div",
    { className: "game-card__genres", attrs: { "aria-label": "Genres" } },
    game.genres.slice(0, compact ? 1 : 2).map((genre) => createBadge(genre, "genre")),
  );
  const platforms = element(
    "div",
    { className: "game-card__platforms", attrs: { "aria-label": "Platforms" } },
    game.platforms
      .slice(0, compact ? 2 : 3)
      .map((platform) => createBadge(platform, "platform")),
  );
  const status = createStatusBadge(game.status);

  const titleLink = element("a", {
    className: "game-card__title-link",
    text: game.title,
    attrs: { href: detailUrl },
  });
  const heading = element("h3", { className: "game-card__title", attrs: { id: titleId } }, titleLink);
  const description = element("p", {
    className: "game-card__description",
    text: game.shortDescription,
  });
  const meta = element(
    "div",
    { className: "game-card__meta" },
    [
      status,
      game.releaseDate
        ? element("time", {
            className: "game-card__date",
            text: formatDate(game.releaseDate),
            attrs: { datetime: game.releaseDate },
          })
        : null,
    ],
  );
  const action = element("a", {
    className: "game-card__action button button--text",
    text: "Enter world",
    attrs: {
      href: detailUrl,
      "aria-label": `View details for ${game.title}`,
    },
  });
  const body = element("div", { className: "game-card__body" }, [
    genres,
    heading,
    description,
    platforms,
    meta,
    action,
  ]);
  card.append(media, body);
  return card;
}

export function renderGameCards(root, games, options = {}) {
  if (!root) return;
  const fragment = document.createDocumentFragment();
  games.forEach((game) => fragment.append(createGameCard(game, options)));
  replaceChildren(root, fragment);
}

export function renderCatalogError(root, error) {
  if (!root) return;
  const details =
    error?.details?.length > 0
      ? element("details", { className: "error-panel__details" }, [
          element("summary", { text: "Technical details" }),
          element(
            "ul",
            {},
            error.details.slice(0, 8).map((detail) => element("li", { text: detail })),
          ),
        ])
      : null;
  const panel = element(
    "section",
    {
      className: "error-panel",
      attrs: { role: "alert", "aria-labelledby": "catalog-error-title" },
    },
    [
      element("p", { className: "eyebrow", text: "Catalog signal interrupted" }),
      element("h2", {
        attrs: { id: "catalog-error-title" },
        text: "The game archive could not be loaded.",
      }),
      element("p", {
        text:
          "Refresh the page, or contact support if the interruption continues.",
      }),
      element("a", {
        className: "button button--primary",
        text: "Contact support",
        attrs: {
          href: `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
            "FunISP website catalog issue",
          )}`,
        },
      }),
      details,
    ],
  );
  replaceChildren(root, panel);
}
