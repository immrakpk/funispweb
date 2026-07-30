import assert from "node:assert/strict";
import test from "node:test";

import {
  applyCatalogQuery,
  catalogStateToSearchParams,
  clearFilterState,
  deriveFilterOptions,
  filterGames,
  gameMatchesSearch,
  parseCatalogState,
} from "../js/filters.js";

const games = [
  {
    id: "orchard",
    title: "Signal Orchard",
    tagline: "Grow a language",
    shortDescription: "A calm systems puzzle",
    description: "Tune fruit into messages.",
    developer: "North Loop",
    genres: ["Puzzle", "Simulation"],
    platforms: ["Windows", "Linux"],
    tags: ["Cozy", "Signals"],
    status: "Coming Soon",
    featured: true,
    priority: 5,
    announcementDate: "2026-04-01",
  },
  {
    id: "drift",
    title: "Neon Drift Protocol",
    tagline: "Outrun the road",
    shortDescription: "A fast arcade racer",
    description: "Race a reconfiguring city.",
    developer: "Vector House",
    genres: ["Racing", "Arcade"],
    platforms: ["Windows"],
    tags: ["High Speed", "Synthwave"],
    status: "Released",
    featured: false,
    priority: 2,
    releaseDate: "2025-10-12",
  },
  {
    id: "cairnfall",
    title: "Cairnfall",
    tagline: "Carry the mountain",
    shortDescription: "A tactical climbing adventure",
    description: "Guide a party through a moving mountain.",
    developer: "Granite Kite",
    genres: ["Strategy", "Adventure"],
    platforms: ["Linux", "Nintendo Switch"],
    tags: ["Tactical", "Exploration"],
    status: "In Development",
    featured: true,
    priority: 9,
    announcementDate: "2026-06-15",
  },
];

test("filter options are derived, unique, and sorted", () => {
  assert.deepEqual(deriveFilterOptions(games), {
    genres: ["Adventure", "Arcade", "Puzzle", "Racing", "Simulation", "Strategy"],
    platforms: ["Linux", "Nintendo Switch", "Windows"],
    statuses: ["In Development", "Coming Soon", "Released"],
  });
});

test("search covers text, genre, platform, tags, and developer fields", () => {
  assert.equal(gameMatchesSearch(games[0], "north signals"), true);
  assert.equal(gameMatchesSearch(games[1], "racing"), true);
  assert.equal(gameMatchesSearch(games[2], "Nintendo tactical"), true);
  assert.equal(gameMatchesSearch(games[2], "unrelated"), false);
});

test("genre, platform, and status filters work independently", () => {
  assert.deepEqual(filterGames(games, { genres: ["Puzzle"] }).map((g) => g.id), [
    "orchard",
  ]);
  assert.deepEqual(
    filterGames(games, { platforms: ["Linux"] }).map((g) => g.id),
    ["orchard", "cairnfall"],
  );
  assert.deepEqual(
    filterGames(games, { statuses: ["Released"] }).map((g) => g.id),
    ["drift"],
  );
});

test("multiple filters and search combine across categories", () => {
  assert.deepEqual(
    filterGames(games, {
      q: "systems",
      genres: ["Puzzle"],
      platforms: ["Windows"],
      statuses: ["Coming Soon"],
    }).map((game) => game.id),
    ["orchard"],
  );
});

test("an unmatched combination returns an empty result", () => {
  assert.deepEqual(
    filterGames(games, { genres: ["Racing"], platforms: ["Linux"] }),
    [],
  );
});

test("clear filters retains sort and page size but resets filter state and page", () => {
  assert.deepEqual(
    clearFilterState({
      q: "neon",
      genres: ["Racing"],
      platforms: [],
      statuses: ["Released"],
      sort: "newest",
      page: 4,
      pageSize: 20,
    }),
    {
      q: "",
      genres: [],
      platforms: [],
      statuses: [],
      sort: "newest",
      page: 1,
      pageSize: 20,
    },
  );
});

test("query state round-trips and ignores unsupported values", () => {
  const options = deriveFilterOptions(games);
  const initial = parseCatalogState(
    "?q=signal&genre=Puzzle&platform=Linux&status=Coming%20Soon&sort=newest&page=3&size=12",
    options,
  );
  assert.equal(initial.page, 3);
  assert.equal(initial.pageSize, 12);
  assert.deepEqual(initial.genres, ["Puzzle"]);
  const roundTrip = parseCatalogState(catalogStateToSearchParams(initial), options);
  assert.deepEqual(roundTrip, initial);

  const unsupported = parseCatalogState(
    "?genre=Shooter&platform=Dreamcast&status=Unknown&sort=random&size=999",
    options,
  );
  assert.deepEqual(unsupported.genres, []);
  assert.deepEqual(unsupported.platforms, []);
  assert.deepEqual(unsupported.statuses, []);
  assert.equal(unsupported.sort, "featured");
  assert.equal(unsupported.pageSize, 8);
});

test("sorting is stable in intent and does not mutate source data", () => {
  const originalOrder = games.map((game) => game.id);
  const sorted = applyCatalogQuery(games, { sort: "featured" });
  assert.deepEqual(sorted.map((game) => game.id), ["cairnfall", "orchard", "drift"]);
  assert.deepEqual(games.map((game) => game.id), originalOrder);
});
