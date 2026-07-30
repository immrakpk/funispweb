# FunISP signal archive

FunISP is a production-oriented static showcase for an emerging game publisher. It
uses semantic HTML, layered CSS, dependency-free ES modules, original local SVG
artwork, and one JSON source of truth for every game-facing view.

The launch catalog contains original fictional concepts for demonstration. Replace
concept copy and metadata with human-approved commercial information before
presenting any entry as a real product.

## Run locally

Browsers normally block `fetch()` from `file://`, so serve the repository over
HTTP:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000/>. VS Code's Live Server extension is also
suitable. Production requires no server runtime, package install, build, or API.

Node.js 20 or newer is used only for development checks:

```bash
npm test
npm run validate
```

The browser-only validator is available at
<http://localhost:8000/validate.html>.

## Repository map

```text
.
├── index.html, games.html, game.html
├── contact.html, privacy.html, 404.html, validate.html
├── data/games.json                 # single catalog source
├── css/                            # tokens, layout, components, pages, motion
├── js/                             # small ES modules and page controllers
├── images/brand, backgrounds, games/
├── scripts/validate-catalog.js
├── tests/
└── docs/
```

The home stage, statistics, preview cards, genre explorer, upcoming list,
catalog, filters, detail page, and related games all derive from
[`data/games.json`](data/games.json). No game records are duplicated in HTML.

## Maintain the catalog

Follow [`docs/adding-a-game.md`](docs/adding-a-game.md) and use
[`docs/catalog-schema.md`](docs/catalog-schema.md) as the field reference. A game
needs a unique lowercase slug and at least:

```text
images/games/<slug>/card.svg
images/games/<slug>/cover.svg
images/games/<slug>/hero.svg
```

Optional galleries live in the same folder. SVGs can be replaced with optimized
AVIF, WebP, PNG, or JPEG files after updating only the corresponding JSON paths.
Keep useful subjects away from image edges and keep titles in HTML, not artwork.
Author composition-specific alt text beside each primary image path in
`data/games.json`; gallery entries keep `src`, `alt`, and visible `caption`
together.

Run both checks after any catalog or artwork change:

```bash
npm run validate
npm test
```

## Deploy on GitHub Pages

This repository is deliberately a no-build Pages site. Push it to a GitHub
repository, then in **Settings → Pages** choose **Deploy from a branch**, select
the production branch (usually `main`), and publish from `/(root)`.

For a public repository, GitHub Pages does not require a separate hosting bill;
the domain registration and DNS provider may still have their own cost. The root
[`CNAME`](CNAME) targets `funisp.com`. Configure and verify the domain before
enabling HTTPS. Exact records, ordering, rollback notes, and launch checks are in
[`docs/deployment.md`](docs/deployment.md).

The current site is intentionally a non-transactional showcase. Review GitHub
Pages' current usage limits before adding commerce, payments, accounts, or SaaS
features.

Do not add a default Pages Actions workflow for this setup: branch publishing
serves the static source directly and honors the root `CNAME`.

## Quality references

- [`docs/design-system.md`](docs/design-system.md)
- [`docs/accessibility.md`](docs/accessibility.md)
- [`tests/smoke-test.md`](tests/smoke-test.md)
- [`requirements.md`](requirements.md)

No analytics, cookies, autoplay audio, backend, form processor, secrets, or
third-party runtime libraries are included.
