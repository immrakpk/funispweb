import {
  getDateTimestamp,
  normalizeText,
  toArray,
  uniqueSorted,
} from "./utils.js";
import { GAME_STATUSES } from "./catalog.js";

export const SORT_MODES = Object.freeze([
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "title-asc", label: "Title A–Z" },
  { value: "title-desc", label: "Title Z–A" },
  { value: "coming-soon", label: "Coming Soon" },
  { value: "released", label: "Released" },
]);

export const DEFAULT_CATALOG_STATE = Object.freeze({
  q: "",
  genres: [],
  platforms: [],
  statuses: [],
  sort: "featured",
  page: 1,
  pageSize: 8,
});

function asSelections(value) {
  const values = Array.isArray(value) ? value : value ? [value] : [];
  return values
    .flatMap((item) => String(item).split(","))
    .map((item) => item.trim())
    .filter(Boolean);
}

function canonicalSelections(values, allowed = []) {
  if (!allowed.length) return [];
  const canonical = new Map(allowed.map((value) => [normalizeText(value), value]));
  return uniqueSorted(
    asSelections(values)
      .map((value) => canonical.get(normalizeText(value)))
      .filter(Boolean),
  );
}

export function deriveFilterOptions(games) {
  const genres = uniqueSorted(games.flatMap((game) => toArray(game.genres)));
  const platforms = uniqueSorted(
    games.flatMap((game) => toArray(game.platforms)),
  );
  const foundStatuses = new Set(
    games.map((game) => game.status).filter(Boolean),
  );
  const statuses = GAME_STATUSES.filter((status) => foundStatuses.has(status));
  return { genres, platforms, statuses };
}

export function gameMatchesSearch(game, query) {
  const normalizedQuery = normalizeText(query);
  if (!normalizedQuery) return true;

  const searchable = normalizeText(
    [
      game.title,
      game.tagline,
      game.shortDescription,
      game.description,
      game.developer,
      ...toArray(game.genres),
      ...toArray(game.platforms),
      ...toArray(game.tags),
    ].join(" "),
  );
  return normalizedQuery.split(" ").every((term) => searchable.includes(term));
}

function gameMatchesSelection(gameValues, selections) {
  if (!selections.length) return true;
  const values = new Set(toArray(gameValues).map(normalizeText));
  return selections.some((selection) => values.has(normalizeText(selection)));
}

export function filterGames(games, state = {}) {
  const genres = asSelections(state.genres ?? state.genre);
  const platforms = asSelections(state.platforms ?? state.platform);
  const statuses = asSelections(state.statuses ?? state.status);
  return games.filter(
    (game) =>
      gameMatchesSearch(game, state.q ?? state.search ?? "") &&
      gameMatchesSelection(game.genres, genres) &&
      gameMatchesSelection(game.platforms, platforms) &&
      gameMatchesSelection([game.status], statuses),
  );
}

function compareTitle(a, b) {
  return a.title.localeCompare(b.title, "en", {
    sensitivity: "base",
    numeric: true,
  });
}

function gameTimestamp(game) {
  return (
    getDateTimestamp(game.releaseDate) ??
    getDateTimestamp(game.announcementDate) ??
    null
  );
}

function compareDates(a, b, direction = "desc") {
  const aTime = gameTimestamp(a);
  const bTime = gameTimestamp(b);
  if (aTime === null && bTime === null) return compareTitle(a, b);
  if (aTime === null) return 1;
  if (bTime === null) return -1;
  return direction === "asc" ? aTime - bTime : bTime - aTime;
}

export function sortGames(games, mode = DEFAULT_CATALOG_STATE.sort) {
  const sorted = [...games];
  switch (mode) {
    case "newest":
      return sorted.sort((a, b) => compareDates(a, b, "desc"));
    case "oldest":
      return sorted.sort((a, b) => compareDates(a, b, "asc"));
    case "title-asc":
      return sorted.sort(compareTitle);
    case "title-desc":
      return sorted.sort((a, b) => compareTitle(b, a));
    case "coming-soon": {
      const rank = new Map([
        ["Coming Soon", 0],
        ["Announced", 1],
        ["In Development", 2],
        ["Concept", 3],
        ["Early Access", 4],
      ]);
      return sorted.sort((a, b) => {
        const aRank = rank.get(a.status) ?? 10;
        const bRank = rank.get(b.status) ?? 10;
        return aRank - bRank || compareDates(a, b, "asc");
      });
    }
    case "released":
      return sorted.sort((a, b) => {
        const statusDifference =
          Number(b.status === "Released") - Number(a.status === "Released");
        return statusDifference || compareDates(a, b, "desc");
      });
    case "featured":
    default:
      return sorted.sort(
        (a, b) =>
          Number(b.featured) - Number(a.featured) ||
          (Number(b.priority) || 0) - (Number(a.priority) || 0) ||
          compareTitle(a, b),
      );
  }
}

export function applyCatalogQuery(games, state = {}) {
  return sortGames(filterGames(games, state), state.sort);
}

function parsePositiveInteger(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

function getParamSelections(parameters, key) {
  return parameters
    .getAll(key)
    .flatMap((value) => value.split(","))
    .map((value) => value.trim())
    .filter(Boolean);
}

export function parseCatalogState(
  search = "",
  options = { genres: [], platforms: [], statuses: [] },
) {
  const parameters =
    search instanceof URLSearchParams
      ? search
      : new URLSearchParams(String(search).replace(/^\?/, ""));
  const validSortModes = new Set(SORT_MODES.map(({ value }) => value));
  const requestedSort = parameters.get("sort") || DEFAULT_CATALOG_STATE.sort;
  const requestedPageSize = parsePositiveInteger(
    parameters.get("size"),
    DEFAULT_CATALOG_STATE.pageSize,
  );

  return {
    q: (parameters.get("q") || "").trim().replace(/\s+/g, " "),
    genres: canonicalSelections(
      getParamSelections(parameters, "genre"),
      options.genres,
    ),
    platforms: canonicalSelections(
      getParamSelections(parameters, "platform"),
      options.platforms,
    ),
    statuses: canonicalSelections(
      getParamSelections(parameters, "status"),
      options.statuses,
    ),
    sort: validSortModes.has(requestedSort)
      ? requestedSort
      : DEFAULT_CATALOG_STATE.sort,
    page: parsePositiveInteger(
      parameters.get("page"),
      DEFAULT_CATALOG_STATE.page,
    ),
    pageSize: [8, 12, 20].includes(requestedPageSize)
      ? requestedPageSize
      : DEFAULT_CATALOG_STATE.pageSize,
  };
}

export function catalogStateToSearchParams(state = {}) {
  const parameters = new URLSearchParams();
  const q = String(state.q || "").trim().replace(/\s+/g, " ");
  if (q) parameters.set("q", q);
  for (const genre of asSelections(state.genres)) {
    parameters.append("genre", genre);
  }
  for (const platform of asSelections(state.platforms)) {
    parameters.append("platform", platform);
  }
  for (const status of asSelections(state.statuses)) {
    parameters.append("status", status);
  }
  if (state.sort && state.sort !== DEFAULT_CATALOG_STATE.sort) {
    parameters.set("sort", state.sort);
  }
  if (Number(state.pageSize) !== DEFAULT_CATALOG_STATE.pageSize) {
    parameters.set("size", String(state.pageSize));
  }
  if (Number(state.page) > 1) parameters.set("page", String(state.page));
  return parameters;
}

export function hasActiveFilters(state = {}) {
  return Boolean(
    normalizeText(state.q) ||
      asSelections(state.genres).length ||
      asSelections(state.platforms).length ||
      asSelections(state.statuses).length,
  );
}

export function clearFilterState(state = {}) {
  return {
    ...state,
    q: "",
    genres: [],
    platforms: [],
    statuses: [],
    page: 1,
  };
}
