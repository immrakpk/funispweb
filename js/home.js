import {
  createBadge,
  createStatusBadge,
  createGameCard,
  loadCatalog,
  renderCatalogError,
  renderGameCards,
} from "./catalog.js";
import { deriveFilterOptions, sortGames } from "./filters.js";
import { isMotionEnabled } from "./theme-effects.js";
import {
  createImage,
  element,
  formatDate,
  gameDetailUrl,
  query,
  replaceChildren,
  safeExternalUrl,
} from "./utils.js";

function featuredView(game, index) {
  const titleId = `featured-game-${game.slug}`;
  const artwork = createImage({
    src: game.heroImage,
    alt: game.heroImageAlt,
    className: "featured-game__image featured-signal__image",
    width: 1600,
    height: 900,
    loading: index === 0 ? "eager" : "lazy",
  });
  const media = element("div", { className: "featured-game__art featured-signal__media" }, [
    artwork,
    element("div", {
      className: "featured-signal__scrim",
      attrs: { "aria-hidden": "true" },
    }),
  ]);
  const genres = element(
    "div",
    { className: "featured-game__meta featured-signal__genres" },
    game.genres.slice(0, 2).map((genre) => createBadge(genre, "genre")),
  );
  const platforms = element(
    "div",
    { className: "featured-game__meta featured-signal__platforms", attrs: { "aria-label": "Platforms" } },
    game.platforms.slice(0, 4).map((platform) => createBadge(platform, "platform")),
  );
  const actions = [
    element("a", {
      className: "button button--primary",
      text: "Enter world",
      attrs: {
        href: gameDetailUrl(game),
        "aria-label": `View ${game.title}`,
      },
    }),
  ];
  const trailerUrl = safeExternalUrl(game.trailerUrl);
  if (trailerUrl) {
    actions.push(
      element("a", {
        className: "button button--ghost",
        text: "Watch trailer",
        attrs: { href: trailerUrl, target: "_blank", rel: "noopener noreferrer" },
      }),
    );
  }

  const copy = element("div", { className: "featured-game__content featured-signal__copy" }, [
    element("div", { className: "featured-game__meta featured-signal__status" }, [
      createStatusBadge(game.status),
      game.releaseDate
        ? element("time", {
            text: formatDate(game.releaseDate),
            attrs: { datetime: game.releaseDate },
          })
        : null,
    ]),
    genres,
    element("h2", {
      className: "featured-game__title featured-signal__title",
      text: game.title,
      attrs: { id: titleId },
    }),
    element("p", {
      className: "featured-game__tagline featured-signal__tagline",
      text: game.tagline,
    }),
    element("p", {
      className: "featured-game__description featured-signal__description",
      text: game.shortDescription,
    }),
    platforms,
    element("div", { className: "featured-game__actions featured-signal__actions cluster" }, actions),
  ]);
  const article = element(
    "article",
    {
      className: "featured-game featured-signal",
      attrs: { "aria-labelledby": titleId },
      dataset: { gameId: game.id },
    },
    [media, copy],
  );
  article.style.setProperty("--game-accent", game.accentColor);
  article.style.setProperty("--game-secondary", game.secondaryColor);
  return article;
}

function initFeaturedStage(games) {
  const stage = query("[data-featured-stage]");
  const viewport = query("[data-featured-viewport]", stage);
  if (!stage || !viewport) return;
  stage.setAttribute("aria-busy", "false");
  viewport.setAttribute("aria-busy", "false");
  const featured = sortGames(
    games.filter((game) => game.featured),
    "featured",
  );
  if (!featured.length && games.length) featured.push(sortGames(games)[0]);

  const previous = query("[data-featured-previous]", stage);
  const next = query("[data-featured-next]", stage);
  const pause = query("[data-featured-pause]", stage);
  const position = query("[data-featured-position]", stage);
  let index = 0;
  let timer = 0;
  let userPaused = false;
  let interactionPaused = false;
  let motionAllowed = isMotionEnabled();

  function render({ announcePosition = true } = {}) {
    if (!featured.length) {
      replaceChildren(
        viewport,
        element("div", { className: "notice", attrs: { role: "status" } }, [
          element("strong", { text: "Featured frequency is quiet." }),
          element("p", { text: "No featured worlds are transmitting yet." }),
        ]),
      );
      return;
    }
    replaceChildren(viewport, featuredView(featured[index], index));
    if (position) {
      position.setAttribute("aria-live", announcePosition ? "polite" : "off");
      position.textContent = `Signal ${index + 1} / ${featured.length}`;
      if (!announcePosition) {
        requestAnimationFrame(() => position.setAttribute("aria-live", "polite"));
      }
    }
  }

  function stopTimer() {
    if (timer) window.clearInterval(timer);
    timer = 0;
  }

  function syncTimer() {
    stopTimer();
    if (
      featured.length > 1 &&
      motionAllowed &&
      !userPaused &&
      !interactionPaused &&
      !document.hidden
    ) {
      timer = window.setInterval(() => {
        index = (index + 1) % featured.length;
        render({ announcePosition: false });
      }, 9_000);
    }
    if (pause) {
      pause.textContent = userPaused ? "Resume rotation" : "Pause rotation";
      pause.setAttribute("aria-pressed", String(userPaused));
    }
  }

  function move(direction) {
    index = (index + direction + featured.length) % featured.length;
    render();
    syncTimer();
  }

  const hasMultiple = featured.length > 1;
  [previous, next, pause].forEach((control) => {
    if (control) control.disabled = !hasMultiple;
  });
  previous?.addEventListener("click", () => move(-1));
  next?.addEventListener("click", () => move(1));
  pause?.addEventListener("click", () => {
    userPaused = !userPaused;
    syncTimer();
  });
  stage.addEventListener("pointerenter", () => {
    interactionPaused = true;
    syncTimer();
  });
  stage.addEventListener("pointerleave", () => {
    interactionPaused = false;
    syncTimer();
  });
  stage.addEventListener("focusin", () => {
    interactionPaused = true;
    syncTimer();
  });
  stage.addEventListener("focusout", (event) => {
    if (!stage.contains(event.relatedTarget)) {
      interactionPaused = false;
      syncTimer();
    }
  });
  document.addEventListener("visibilitychange", syncTimer);
  globalThis.addEventListener("funisp:motionchange", (event) => {
    motionAllowed = event.detail.enabled;
    syncTimer();
  });
  render({ announcePosition: false });
  syncTimer();
}

function renderStats(games) {
  const developmentStatuses = new Set([
    "Concept",
    "In Development",
    "Announced",
    "Coming Soon",
    "Early Access",
  ]);
  const options = deriveFilterOptions(games);
  const values = {
    total: games.length,
    development: games.filter((game) => developmentStatuses.has(game.status))
      .length,
    genres: options.genres.length,
    platforms: options.platforms.length,
  };
  for (const [key, value] of Object.entries(values)) {
    const node = query(`[data-stat="${key}"]`);
    if (node) node.textContent = String(value).padStart(2, "0");
  }
}

function renderGenres(games) {
  const root = query("[data-genre-explorer]");
  if (!root) return;
  const list = query(".genre-explorer__list", root) ?? root;
  const counts = new Map();
  games.forEach((game) => {
    game.genres.forEach((genre) => counts.set(genre, (counts.get(genre) || 0) + 1));
  });
  const entries = [...counts].sort(
    ([aGenre, aCount], [bGenre, bCount]) =>
      bCount - aCount || aGenre.localeCompare(bGenre),
  );
  if (!entries.length) {
    replaceChildren(
      list,
      element("div", { className: "notice", attrs: { role: "status" } }, [
        element("strong", { text: "No genre signals mapped." }),
        element("p", {
          text: "The constellation will appear when worlds enter the catalog.",
        }),
      ]),
    );
    return;
  }
  replaceChildren(
    list,
    element(
      "ul",
      { className: "genre-links", attrs: { role: "list" } },
      entries.map(([genre, count], index) =>
        element(
          "li",
          {},
          element("a", {
            className: "genre-link genre-signal",
            attrs: {
              href: `games.html?genre=${encodeURIComponent(genre)}`,
              "aria-label": `${genre}, ${count} ${count === 1 ? "game" : "games"}`,
            },
            dataset: { orbit: (index % 4) + 1 },
          }, [
            element("span", { className: "genre-signal__name", text: genre }),
            element("span", {
              className: "genre-link__count genre-signal__count",
              text: String(count).padStart(2, "0"),
              attrs: { "aria-hidden": "true" },
            }),
          ]),
        ),
      ),
    ),
  );
}

function renderUpcoming(games) {
  const root = query("[data-upcoming-games]");
  if (!root) return;
  root.setAttribute("aria-busy", "false");
  const upcomingStatuses = new Set([
    "Concept",
    "In Development",
    "Announced",
    "Coming Soon",
    "Early Access",
  ]);
  const upcoming = sortGames(
    games.filter((game) => upcomingStatuses.has(game.status)),
    "featured",
  ).slice(0, 4);
  if (!upcoming.length) {
    replaceChildren(
      root,
      element("div", { className: "notice", attrs: { role: "status" } }, [
        element("strong", { text: "The horizon is quiet." }),
        element("p", { text: "No approaching game signals are currently mapped." }),
      ]),
    );
    return;
  }

  replaceChildren(
    root,
    ...upcoming.map((game) => {
      const article = element(
        "a",
        {
          className: "upcoming-item upcoming-signal",
          attrs: {
            href: gameDetailUrl(game),
            "aria-label": `View ${game.title}`,
          },
          dataset: { gameId: game.id },
        },
        [
          element("div", {}, [
            element("span", {
              className: "upcoming-item__status",
              text: game.status,
            }),
            game.releaseDate
              ? element("time", {
                  className: "upcoming-item__date",
                  text: ` · ${formatDate(game.releaseDate)}`,
                  attrs: { datetime: game.releaseDate },
                })
              : element("span", {
                  className: "upcoming-item__date",
                  text: " · Date unannounced",
                }),
          ]),
          element("h3", {
            className: "upcoming-item__title",
            text: game.title,
          }),
          element("p", {
            className: "upcoming-item__tagline",
            text: game.tagline,
          }),
          element("span", {
            className: "upcoming-item__arrow",
            text: "→",
            attrs: { "aria-hidden": "true" },
          }),
        ],
      );
      article.style.setProperty("--game-accent", game.accentColor);
      return article;
    }),
  );
}

export async function initHomePage() {
  const gameGrid = query("[data-home-games]");
  try {
    const catalog = await loadCatalog();
    const games = catalog.games;
    initFeaturedStage(games);
    renderStats(games);
    renderGenres(games);
    renderUpcoming(games);
    if (gameGrid) {
      if (games.length) {
        renderGameCards(gameGrid, sortGames(games, "featured").slice(0, 6));
      } else {
        replaceChildren(
          gameGrid,
          element(
            "section",
            {
              className: "empty-state",
              attrs: { role: "status", "aria-labelledby": "home-empty-title" },
            },
            [
              element("p", { className: "eyebrow", text: "Archive standing by" }),
              element("h3", {
                attrs: { id: "home-empty-title" },
                text: "No worlds are indexed yet.",
              }),
              element("p", {
                text: "New game signals will appear here as they enter the catalog.",
              }),
            ],
          ),
        );
      }
      gameGrid.setAttribute("aria-busy", "false");
    }
  } catch (error) {
    if (gameGrid) {
      renderCatalogError(gameGrid, error);
      gameGrid.setAttribute("aria-busy", "false");
    }
    const featuredViewport = query("[data-featured-viewport]");
    if (featuredViewport) {
      replaceChildren(
        featuredViewport,
        element("p", {
          className: "notice notice--warning",
          text: "Featured game signal unavailable. The rest of FunISP is still online.",
        }),
      );
      featuredViewport.setAttribute("aria-busy", "false");
    }
    query("[data-featured-stage]")?.setAttribute("aria-busy", "false");
    const genreList = query(".genre-explorer__list");
    if (genreList) {
      replaceChildren(
        genreList,
        element("p", {
          className: "notice",
          text: "Genre coordinates are temporarily unavailable.",
        }),
      );
    }
    const upcoming = query("[data-upcoming-games]");
    if (upcoming) {
      replaceChildren(
        upcoming,
        element("p", {
          className: "notice",
          text: "Upcoming-world telemetry is temporarily unavailable.",
        }),
      );
      upcoming.setAttribute("aria-busy", "false");
    }
  }
}
