import {
  createBadge,
  createStatusBadge,
  loadCatalog,
  renderCatalogError,
  renderGameCards,
} from "./catalog.js";
import {
  createImage,
  element,
  formatDate,
  query,
  replaceChildren,
  safeExternalUrl,
  setMetaContent,
} from "./utils.js";

function externalLink(label, url, className = "button button--ghost") {
  const safeUrl = safeExternalUrl(url);
  return safeUrl
    ? element("a", {
        className,
        text: label,
        attrs: { href: safeUrl, target: "_blank", rel: "noopener noreferrer" },
      })
    : null;
}

function detailRow(term, description) {
  if (!description || (Array.isArray(description) && !description.length)) return null;
  const content = Array.isArray(description)
    ? description.join(" · ")
    : description?.nodeType
      ? description
      : String(description);
  return element("div", { className: "game-dossier__row" }, [
    element("dt", { text: term }),
    element("dd", description?.nodeType ? {} : { text: content }, description?.nodeType ? content : []),
  ]);
}

function renderStringList(title, items, className = "") {
  if (!Array.isArray(items) || !items.length) return null;
  return element(
    "section",
    { className: `game-info-section ${className}`.trim() },
    [
      element("h2", { text: title }),
      element(
        "ul",
        { className: "feature-list" },
        items.map((item) => element("li", { text: item })),
      ),
    ],
  );
}

function titleCase(value) {
  return String(value)
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function renderSystemRequirements(requirements) {
  if (!requirements) return null;
  const content = [];
  if (typeof requirements === "string") {
    content.push(element("p", { text: requirements }));
  } else if (Array.isArray(requirements)) {
    content.push(
      element(
        "ul",
        { className: "requirements-list" },
        requirements.map((item) => element("li", { text: String(item) })),
      ),
    );
  } else if (typeof requirements === "object") {
    for (const [label, value] of Object.entries(requirements)) {
      if (value === null || value === undefined || value === "") continue;
      content.push(
        element("div", { className: "requirements-list__row" }, [
          element("h3", { text: titleCase(label) }),
          Array.isArray(value)
            ? element(
                "ul",
                {},
                value.map((item) => element("li", { text: String(item) })),
              )
            : typeof value === "object"
              ? element(
                  "dl",
                  {},
                  Object.entries(value).map(([key, entry]) =>
                    detailRow(titleCase(key), String(entry)),
                  ),
                )
              : element("p", { text: String(value) }),
        ]),
      );
    }
  }
  if (!content.length) return null;
  return element("section", { className: "game-info-section system-requirements" }, [
    element("h2", { text: "System requirements" }),
    ...content,
  ]);
}

function renderGallery(game) {
  if (!game.gallery?.length) return null;
  return element(
    "section",
    {
      className: "game-info-section game-gallery-section",
      attrs: { "aria-labelledby": "gallery-title" },
    },
    [
      element("p", { className: "eyebrow", text: "Visual telemetry" }),
      element("h2", { text: "Media gallery", attrs: { id: "gallery-title" } }),
      element(
        "div",
        { className: "game-gallery" },
        game.gallery.map((galleryItem) =>
          element("figure", { className: "game-gallery__item" }, [
            createImage({
              src: galleryItem.src,
              alt: galleryItem.alt,
              width: 1600,
              height: 900,
            }),
            element("figcaption", {
              className: "game-gallery__caption",
              text: galleryItem.caption,
            }),
          ]),
        ),
      ),
    ],
  );
}

function renderGame(game) {
  const root = query("[data-game-detail]");
  if (!root) return;

  root.classList.add("game-detail");
  root.style.setProperty("--game-accent", game.accentColor);
  root.style.setProperty("--game-secondary", game.secondaryColor);

  const heroMedia = element("div", { className: "game-hero__media" }, [
    createImage({
      src: game.heroImage,
      alt: game.heroImageAlt,
      className: "game-detail__hero-image game-hero__image game-hero__backdrop",
      width: 1600,
      height: 900,
      loading: "eager",
    }),
    element("div", {
      className: "game-hero__veil",
      attrs: { "aria-hidden": "true" },
    }),
  ]);

  const heroActions = [
    externalLink("Watch trailer", game.trailerUrl, "button button--primary"),
    externalLink("Official website", game.websiteUrl),
    externalLink("Download", game.downloadUrl),
  ].filter(Boolean);

  const hero = element("header", { className: "game-detail__hero game-hero" }, [
    heroMedia,
    element("div", { className: "shell shell--wide game-detail__hero-content game-hero__layout" }, [
      element("div", { className: "game-hero__copy" }, [
        element("div", { className: "game-hero__signal" }, [
          createStatusBadge(game.status),
          element("span", { text: `Archive / ${game.id}` }),
        ]),
        element("h1", { text: game.title }),
        element("p", {
          className: "game-detail__tagline game-hero__tagline",
          text: game.tagline,
        }),
        element("p", {
          className: "game-hero__summary",
          text: game.shortDescription,
        }),
        element(
          "div",
          { className: "game-detail__meta game-hero__genres" },
          game.genres.map((genre) => createBadge(genre, "genre")),
        ),
        element(
          "div",
          { className: "game-detail__meta game-hero__platforms", attrs: { "aria-label": "Platforms" } },
          game.platforms.map((platform) => createBadge(platform, "platform")),
        ),
        heroActions.length
          ? element("div", { className: "game-detail__actions game-hero__actions cluster" }, heroActions)
          : null,
      ]),
    ]),
  ]);

  const descriptionSections = String(game.description)
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .map((paragraph) => element("p", { text: paragraph }));

  const storeLinks = game.storeLinks?.length
    ? element("section", { className: "game-info-section store-links" }, [
        element("h2", { text: "Find this world" }),
        element(
          "div",
          { className: "store-links__list" },
          game.storeLinks.map((link) =>
            externalLink(link.label, link.url, "button button--ghost"),
          ),
        ),
      ])
    : null;

  const facts = element("section", { className: "game-info-section game-facts-section" }, [
    element("h2", { text: "World dossier" }),
    element("dl", { className: "detail-facts" }, [
      detailRow("Status", game.status),
      detailRow(
        "Release",
        game.releaseDate
          ? element("time", {
              text: formatDate(game.releaseDate),
              attrs: { datetime: game.releaseDate },
            })
          : "To be announced",
      ),
      detailRow("Developer", game.developer),
      detailRow("Publisher", game.publisher),
      detailRow("Player modes", game.playerModes),
      detailRow("Age rating", game.ageRating || "Rating pending"),
      detailRow("Genres", game.genres),
      detailRow("Platforms", game.platforms),
    ]),
    game.tags?.length
      ? element(
          "div",
          { className: "game-dossier__tags", attrs: { "aria-label": "Game tags" } },
          game.tags.map((tag) => createBadge(tag, "tag")),
        )
      : null,
  ]);

  const mainContent = element("div", { className: "game-detail__copy game-detail__content" }, [
    element("section", { className: "game-info-section game-description" }, [
      element("p", { className: "eyebrow", text: "World briefing" }),
      element("h2", { text: "About the game" }),
      element("div", { className: "game-detail__description" }, descriptionSections),
    ]),
    facts,
    renderStringList("Core features", game.features, "game-features"),
    renderStringList(
      "Accessibility information",
      game.accessibility,
      "game-accessibility",
    ),
    renderSystemRequirements(game.systemRequirements),
    storeLinks,
    renderGallery(game),
  ]);

  const body = element("div", { className: "shell shell--wide game-detail__layout" }, [
    element(
      "figure",
      { className: "game-detail__cover" },
      createImage({
        src: game.coverImage,
        alt: game.coverImageAlt,
        width: 800,
        height: 1200,
        loading: "eager",
      }),
    ),
    mainContent,
  ]);
  body.classList.add("game-detail__body");
  replaceChildren(root, hero, body);
  root.setAttribute("aria-busy", "false");
}

function relatedScore(source, candidate) {
  const sharedGenres = candidate.genres.filter((genre) =>
    source.genres.includes(genre),
  ).length;
  const sharedTags = candidate.tags.filter((tag) => source.tags.includes(tag)).length;
  const sharedPlatforms = candidate.platforms.filter((platform) =>
    source.platforms.includes(platform),
  ).length;
  return sharedGenres * 4 + sharedTags * 1.5 + sharedPlatforms * 0.25;
}

function renderRelated(game, games) {
  const root = query("[data-related-games]");
  if (!root) return;
  const related = games
    .filter((candidate) => candidate.id !== game.id)
    .map((candidate) => ({
      candidate,
      score: relatedScore(game, candidate),
    }))
    .sort(
      (a, b) =>
        b.score - a.score ||
        Number(b.candidate.priority) - Number(a.candidate.priority),
    )
    .slice(0, 3)
    .map(({ candidate }) => candidate);
  const section = root.closest(".related-sector, section");
  if (!related.length) {
    if (section) section.hidden = true;
    return;
  }
  renderGameCards(root, related, { compact: true });
}

function renderUnknownGame(identifier) {
  const root = query("[data-game-detail]");
  if (!root) return;
  replaceChildren(
    root,
    element(
      "section",
      {
        className: "shell section empty-state",
        attrs: { role: "alert", "aria-labelledby": "unknown-game-title" },
      },
      [
        element("p", { className: "eyebrow", text: "World not found" }),
        element("h1", {
          attrs: { id: "unknown-game-title" },
          text: "These coordinates point beyond the published map.",
        }),
        element("p", {
          text: identifier
            ? `No catalog signal matches “${identifier}”. It may have moved or returned to development.`
            : "No game coordinate was supplied.",
        }),
        element("div", { className: "cluster" }, [
          element("a", {
            className: "button button--primary",
            text: "Explore games",
            attrs: { href: "games.html" },
          }),
          element("a", {
            className: "button button--ghost",
            text: "Contact support",
            attrs: { href: "contact.html?topic=website-problem" },
          }),
        ]),
      ],
    ),
  );
  root.setAttribute("aria-busy", "false");
  const relatedSection = query("[data-related-games]")?.closest(
    ".related-sector, section",
  );
  if (relatedSection) relatedSection.hidden = true;
  document.title = "World Not Found — FunISP";
}

function updatePageMetadata(game) {
  const title = `${game.title} — FunISP`;
  const canonicalUrl = new URL("game.html", location.href);
  canonicalUrl.searchParams.set("id", game.slug);
  document.title = title;
  setMetaContent('meta[name="description"]', game.shortDescription);
  setMetaContent('meta[property="og:title"]', title);
  setMetaContent('meta[property="og:description"]', game.shortDescription);
  setMetaContent('meta[property="og:url"]', canonicalUrl.href);
  setMetaContent('meta[name="twitter:title"]', title);
  setMetaContent('meta[name="twitter:description"]', game.shortDescription);
  const canonical = query('link[rel="canonical"]');
  canonical?.setAttribute("href", canonicalUrl.href);

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "VideoGame",
    name: game.title,
    description: game.shortDescription,
    image: new URL(game.heroImage, location.href).href,
    author: { "@type": "Organization", name: game.developer },
    publisher: { "@type": "Organization", name: game.publisher },
    gamePlatform: game.platforms,
    genre: game.genres,
    playMode: game.playerModes,
  };
  if (game.releaseDate) structuredData.datePublished = game.releaseDate;
  const script = element("script", {
    attrs: { type: "application/ld+json", id: "game-structured-data" },
    text: JSON.stringify(structuredData),
  });
  query("#game-structured-data")?.remove();
  document.head.append(script);
}

export async function initGameDetailsPage() {
  const root = query("[data-game-detail]");
  if (!root) return;
  const parameters = new URLSearchParams(location.search);
  const identifier = (
    parameters.get("id") ||
    parameters.get("slug") ||
    ""
  ).trim();

  try {
    const catalog = await loadCatalog();
    const game = catalog.games.find(
      (candidate) => candidate.id === identifier || candidate.slug === identifier,
    );
    if (!game) {
      renderUnknownGame(identifier);
      return;
    }
    renderGame(game);
    renderRelated(game, catalog.games);
    updatePageMetadata(game);
  } catch (error) {
    renderCatalogError(root, error);
    root.setAttribute("aria-busy", "false");
    const relatedSection = query("[data-related-games]")?.closest(
      ".related-sector, section",
    );
    if (relatedSection) relatedSection.hidden = true;
  }
}
