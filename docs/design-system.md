# FunISP design system

The visual language is a restrained “signal archive”: deep blue-black space,
precise luminous edges, warm amber wayfinding, dense game art, and editorial
typography. It should feel authored and game-facing without turning controls into
decoration.

`css/tokens.css` is the source of truth. Add a token before repeating a new
design value across components.

## Color

| Role | Token | Value |
| --- | --- | --- |
| Page void | `--ink-950` | `#03060a` |
| Deep layers | `--ink-900` through `--ink-750` | blue-black scale |
| Solid panel | `--surface-solid` | `#09131e` |
| Primary text | `--paper` | `#f3fafb` |
| Secondary text | `--paper-soft` | `#d7e7e9` |
| Muted text | `--muted` | `#94aeb4` |
| Primary signal | `--cyan` | `#71ecf2` |
| Wayfinding accent | `--amber` | `#f4ba57` |
| Rare expressive accent | `--magenta` | `#df68aa` |
| Success / error | `--green` / `--red` | semantic only |

Borders use `--line-faint`, `--line`, and `--line-strong`. Neon is reserved for
edges, small labels, focus, and status—never large body text. Each game provides
`accentColor` and `secondaryColor`; runtime components expose these as
`--game-accent` and `--game-secondary`.

Status colors are centrally mapped. Do not communicate status by color alone:
every status keeps a visible text label.

## Type

- `--font-display`: condensed system stack for expressive headings.
- `--font-body`: highly readable system sans-serif stack.
- `--font-mono`: platform-safe monospace stack for coordinates, dates, filters,
  micro-labels, and telemetry.

No remote font request is required. The fluid type scale runs from `--text-xs` to
`--text-3xl`. Body copy should stay near `--measure-copy: 68ch`. Uppercase and
letter spacing belong to short labels, not paragraphs.

## Space and layout

Spacing follows a quarter-rem scale from `--space-1` through `--space-32`.
Primary content uses `--container: 76rem`; media-rich archive layouts may use
`--container-wide: 92rem`. The grid moves from one card on small phones to two on
tablets and three/four on larger screens without allowing unreadably wide cards.

Angular `clip-path` cuts are an identity detail. They belong on a few major
panels and cards; ordinary fields and long-form copy use calmer geometry.

## Components

- **Buttons:** native links for navigation and external actions, native buttons
  for state changes. Primary cyan is limited to the main action.
- **Badges:** genre, platform, tag, and readable controlled-status modifiers.
- **Game card:** 4:5 art, HTML title and description, restrained lift, focus-within
  equivalent to hover, and a large title-link hit area.
- **Featured stage:** one JSON-selected world, 16:9 art, manual previous/next,
  explicit pause, nine-second optional rotation, and pause on hover/focus.
- **Catalog console:** native search/select controls, removable active chips,
  live result count, real pagination, and an authored empty state.
- **Signal meter / genre map:** decorative framing around values calculated from
  the catalog; the genre map remains a real list of links.
- **Transmission terminal:** a form-shaped mail composer that opens the visitor's
  email application and never claims a backend submission.

Controls must remain understandable without scan-line, glow, hover, or motion.

## Motion

Motion durations are `140ms`, `260ms`, and `650ms` with a shared ease-out curve.
Atmosphere is intentionally slow:

- canvas particles cap density by viewport and device capability;
- rendering pauses when the canvas or tab is not visible;
- reveals run once through `IntersectionObserver`;
- featured rotation pauses on interaction and visibility changes;
- a persistent motion toggle stores `funisp-motion` in local storage;
- `prefers-reduced-motion` defaults motion off when no explicit preference exists.

Never add rapid flashes, autoplay audio, large animation libraries, or
pointer-blocking effects.

## Artwork

Game art is local, original, and text-free:

- card: 4:5;
- cover: 2:3;
- hero and gallery: 16:9.

Every world needs its own focal silhouette, motif, composition, and palette—not a
title swap on one gradient. Preserve usable contrast zones for HTML overlays.
Keep SVGs lean, use descriptive filenames, remove editor metadata, and never
embed external raster URLs. `images/image-prompts.json` records future
raster-replacement direction without affecting runtime.

Primary-image alt text and gallery alt/caption pairs live beside the art paths in
`data/games.json`. The generator carries those descriptions into each SVG's
internal `<desc>` without rewriting the catalog, so regeneration cannot erase
human-edited accessibility copy.

When replacing with raster art, prefer AVIF/WebP with a sensible fallback where
needed, confirm intrinsic dimensions, and re-run image-path validation.
