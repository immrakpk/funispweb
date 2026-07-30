import { loadCatalog, renderCatalogError, renderGameCards } from "./catalog.js";
import {
  applyCatalogQuery,
  catalogStateToSearchParams,
  clearFilterState,
  deriveFilterOptions,
  hasActiveFilters,
  parseCatalogState,
} from "./filters.js";
import { paginate, renderPagination } from "./pagination.js";
import {
  debounce,
  element,
  gameDetailUrl,
  query,
  replaceChildren,
  setLiveMessage,
} from "./utils.js";

function populateSelect(select, values, allLabel) {
  if (!select) return;
  const options = [
    element("option", { text: allLabel, attrs: { value: "" } }),
    ...values.map((value) =>
      element("option", { text: value, attrs: { value } }),
    ),
  ];
  replaceChildren(select, options);
}

function createEmptyState(hasFilters) {
  return element(
    "section",
    {
      className: "empty-state",
      attrs: { role: "status", "aria-labelledby": "empty-state-title" },
    },
    [
      element("p", { className: "eyebrow", text: "No signals found" }),
      element("h2", {
        attrs: { id: "empty-state-title" },
        text: "No published worlds match these coordinates.",
      }),
      element("p", {
        text: hasFilters
          ? "Remove a filter or try a broader search."
          : "The archive is quiet right now. New worlds are still forming.",
      }),
      hasFilters
        ? element("button", {
            className: "button button--primary",
            text: "Reset coordinates",
            attrs: { type: "button" },
            dataset: { emptyReset: "true" },
          })
        : null,
    ],
  );
}

function activeFilterEntries(state) {
  return [
    ...(state.q ? [{ key: "q", value: state.q, label: `Search: ${state.q}` }] : []),
    ...state.genres.map((value) => ({ key: "genres", value, label: value })),
    ...state.platforms.map((value) => ({
      key: "platforms",
      value,
      label: value,
    })),
    ...state.statuses.map((value) => ({ key: "statuses", value, label: value })),
  ];
}

function renderFilterChips(root, state) {
  if (!root) return;
  const entries = activeFilterEntries(state);
  replaceChildren(
    root,
    ...entries.map(({ key, value, label }) =>
      element("button", {
        className: "filter-chip",
        attrs: {
          type: "button",
          "aria-label": `Remove filter: ${label}`,
        },
        dataset: { filterKey: key, filterValue: value },
      }, [
        element("span", { text: label }),
        element("span", { text: "×", attrs: { "aria-hidden": "true" } }),
      ]),
    ),
  );
  root.hidden = entries.length === 0;
}

function summaryText(model, catalogTotal) {
  if (!model.totalItems) return `Showing 0 of ${catalogTotal} games`;
  const range =
    model.startIndex + 1 === model.endIndex
      ? `${model.endIndex}`
      : `${model.startIndex + 1}–${model.endIndex}`;
  return `Showing ${range} of ${model.totalItems} matching games · ${catalogTotal} total`;
}

export async function initGamesPage() {
  const grid = query("[data-catalog-grid]");
  if (!grid) return;

  const controls = query("[data-catalog-controls]");
  const stateRoot = query("[data-catalog-state]") ?? grid;
  const search = query("#catalog-search");
  const genre = query("#genre-filter");
  const platform = query("#platform-filter");
  const status = query("#status-filter");
  const sort = query("#catalog-sort");
  const pageSize = query("#page-size");
  const chips = query("[data-active-filters]");
  const summary = query("[data-results-summary]");
  const paginationRoot = query("[data-catalog-pagination]");
  const clearButton = query("[data-clear-filters]");
  const randomButton = query("[data-random-game]");
  summary?.setAttribute("tabindex", "-1");

  let games = [];
  let filterOptions;
  let state;
  let currentPageGames = [];

  function syncControls() {
    if (search && search.value !== state.q) search.value = state.q;
    if (genre) genre.value = state.genres[0] ?? "";
    if (platform) platform.value = state.platforms[0] ?? "";
    if (status) status.value = state.statuses[0] ?? "";
    if (sort) sort.value = state.sort;
    if (pageSize) pageSize.value = String(state.pageSize);
  }

  function updateUrl({ push = false } = {}) {
    const parameters = catalogStateToSearchParams(state);
    const queryString = parameters.toString();
    const nextUrl = `${location.pathname}${queryString ? `?${queryString}` : ""}${
      location.hash
    }`;
    history[push ? "pushState" : "replaceState"]({ catalog: true }, "", nextUrl);
  }

  function render({ announce = true, updateHistory = true } = {}) {
    const filtered = applyCatalogQuery(games, state);
    const model = paginate(filtered, state.page, state.pageSize);
    const pageWasClamped = model.page !== state.page;
    state.page = model.page;
    currentPageGames = model.items;

    grid.setAttribute("aria-busy", "false");
    if (model.items.length) {
      renderGameCards(grid, model.items);
    } else {
      replaceChildren(grid, createEmptyState(hasActiveFilters(state)));
    }

    if (paginationRoot) {
      paginationRoot.hidden = model.totalPages <= 1;
      renderPagination(paginationRoot, model, (page) => {
        state.page = page;
        render({ updateHistory: false });
        updateUrl({ push: true });
        summary?.focus({ preventScroll: true });
        grid.scrollIntoView({
          behavior:
            document.documentElement.dataset.motion === "on" &&
            !globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches
              ? "smooth"
              : "auto",
          block: "start",
        });
      });
    }
    setLiveMessage(summary, summaryText(model, games.length));
    renderFilterChips(chips, state);
    if (clearButton) clearButton.disabled = !hasActiveFilters(state);
    if (randomButton) randomButton.disabled = currentPageGames.length === 0;
    syncControls();
    if (updateHistory || pageWasClamped) updateUrl();
    if (!announce && summary) summary.setAttribute("aria-live", "off");
    else summary?.setAttribute("aria-live", "polite");
  }

  function resetFilters() {
    state = clearFilterState(state);
    render();
    search?.focus();
  }

  try {
    const catalog = await loadCatalog();
    games = catalog.games;
    filterOptions = deriveFilterOptions(games);
    state = parseCatalogState(location.search, filterOptions);

    populateSelect(genre, filterOptions.genres, "All genres");
    populateSelect(platform, filterOptions.platforms, "All platforms");
    populateSelect(status, filterOptions.statuses, "All statuses");
    syncControls();
    render({ announce: false });

    if (catalog.warnings.length || catalog.errors.length) {
      console.warn("FunISP catalog diagnostics", {
        warnings: catalog.warnings,
        errors: catalog.errors,
      });
    }
  } catch (error) {
    controls?.querySelectorAll("input, select, button").forEach((control) => {
      control.disabled = true;
    });
    renderCatalogError(stateRoot, error);
    setLiveMessage(summary, "Catalog signal interrupted", "error");
    return;
  }

  const updateSearch = debounce(() => {
    state.q = search?.value.trim().replace(/\s+/g, " ") ?? "";
    state.page = 1;
    render();
  }, 200);
  search?.addEventListener("input", updateSearch);

  controls?.addEventListener("submit", (event) => event.preventDefault());
  controls?.addEventListener("change", (event) => {
    const target = event.target;
    updateSearch.cancel();
    state.q = search?.value.trim().replace(/\s+/g, " ") ?? "";
    if (target === genre) state.genres = target.value ? [target.value] : [];
    else if (target === platform) {
      state.platforms = target.value ? [target.value] : [];
    } else if (target === status) {
      state.statuses = target.value ? [target.value] : [];
    } else if (target === sort) state.sort = target.value;
    else if (target === pageSize) state.pageSize = Number(target.value);
    else return;
    state.page = 1;
    render();
  });

  chips?.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-filter-key]");
    if (!button) return;
    updateSearch.cancel();
    const { filterKey, filterValue } = button.dataset;
    if (filterKey === "q") state.q = "";
    else {
      state[filterKey] = state[filterKey].filter((value) => value !== filterValue);
    }
    state.page = 1;
    render();
  });
  clearButton?.addEventListener("click", () => {
    updateSearch.cancel();
    resetFilters();
  });
  grid.addEventListener("click", (event) => {
    if (event.target.closest("[data-empty-reset]")) resetFilters();
  });
  randomButton?.addEventListener("click", () => {
    if (!currentPageGames.length) return;
    const game =
      currentPageGames[Math.floor(Math.random() * currentPageGames.length)];
    location.assign(gameDetailUrl(game));
  });

  document.addEventListener("keydown", (event) => {
    const typing =
      event.target.matches?.("input, textarea, select, [contenteditable='true']");
    if (event.key === "/" && !typing && !event.metaKey && !event.ctrlKey) {
      event.preventDefault();
      search?.focus();
    }
  });

  window.addEventListener("popstate", () => {
    updateSearch.cancel();
    state = parseCatalogState(location.search, filterOptions);
    render({ updateHistory: false });
  });
}
