# Catalog schema

`data/games.json` is the only game catalog source. The runtime validates it,
normalizes safe optional values, skips unusable records, and displays a readable
error if no catalog can be loaded. Use `npm run validate` or `validate.html`
before publishing.

## Catalog envelope

| Field | Type | Purpose |
| --- | --- | --- |
| `siteVersion` | string | Catalog/schema release label. |
| `updatedAt` | `YYYY-MM-DD` string | Human maintenance timestamp. |
| `catalogMode` | string, optional | Development disclosure such as `concept-showcase`. |
| `catalogNotice` | string, optional | Human-readable catalog disclaimer. |
| `games` | array | Ordered game records. Required, and may be empty. |

Reordering the array changes the source order, while most views additionally use
`featured`, `priority`, status, or dates.

## Required game fields

| Field | Type and rules | Used for |
| --- | --- | --- |
| `id` | non-empty unique string | Stable internal identity and lookup. |
| `slug` | unique lowercase kebab-case string | Shareable `game.html?id=<slug>` URL and image folder. |
| `title` | non-empty string | Headings, cards, search, metadata. |
| `tagline` | non-empty string | Featured and detail presentation; search. |
| `shortDescription` | non-empty string | Cards, summaries, page metadata. |
| `description` | non-empty string | Full detail copy; search. Blank-line-separated paragraphs are supported. |
| `developer` | non-empty string | Detail facts and search. |
| `publisher` | non-empty string | Detail facts and structured data. |
| `genres` | string array | Primary genre first; cards, filters, search, related games. |
| `platforms` | string array | Badges, dynamic filter, search, related games. |
| `playerModes` | string array | Detail facts. |
| `status` | controlled string | Status badge, filter, sort, upcoming views. |
| `featured` | boolean | Featured stage and featured sort. |
| `priority` | finite number | Descending editorial weight; larger values appear first. |
| `coverImage` | relative local path | 2:3 detail cover. |
| `coverImageAlt` | descriptive string | Accessible description of the cover composition. |
| `heroImage` | relative local path | 16:9 featured/detail art. |
| `heroImageAlt` | descriptive string | Accessible description used by featured and detail hero art. |
| `thumbnailImage` | relative local path | 4:5 catalog card art. |
| `thumbnailImageAlt` | descriptive string | Accessible description used by every game card. |
| `accentColor` | 3- or 6-digit hex color | Per-game edges and highlights. |
| `secondaryColor` | 3- or 6-digit hex color | Supporting per-game color. |
| `tags` | string array | Search, related-game scoring, detail tags. |
| `features` | string array | Detail feature list. |

Arrays are trimmed and case-insensitively deduplicated without changing their
source order. Filter option lists are sorted separately.

## Optional game fields

| Field | Expected type | Behavior when absent or malformed |
| --- | --- | --- |
| `releaseDate` | `YYYY-MM-DD` string or `null` | Displays “to be announced”; invalid dates are ignored with a warning. |
| `announcementDate` | date string | Used as a fallback for chronological sorting. |
| `gallery` | array of `{ "src": local path, "alt": string, "caption": string }` | Each record keeps its image and copy together; the gallery is omitted when empty. |
| `trailerUrl` | absolute HTTP(S) URL | Trailer action is omitted when empty or unsafe. |
| `websiteUrl` | absolute HTTP(S) URL | Website action is omitted. |
| `downloadUrl` | absolute HTTP(S) URL | Download action is omitted. |
| `storeLinks` | array of `{ "label": string, "url": HTTP(S) URL, "platform"?: string }` | Invalid links are individually ignored. |
| `ageRating` | string | Falls back to “Rating pending.” |
| `accessibility` | string array | Accessibility section is omitted. |
| `systemRequirements` | string, string array, or keyed object | Requirements section is omitted. |
| `awards`, `pressQuotes` | string arrays | Reserved for approved production content. |
| `socialLinks` | array | Reserved; not currently rendered. |
| `demoAvailable` | boolean | Reserved. |
| `dna` | keyed numeric object | Optional editorial attributes; not scientific ratings. |

Unknown fields are preserved by normalization, so future UI additions can be
introduced without breaking older renderers.

## Artwork copy

Artwork descriptions are catalog content, not renderer-generated labels. Describe
the visible subject, setting, and action rather than writing “artwork for
Game Title.” Keep `thumbnailImageAlt`, `coverImageAlt`, and `heroImageAlt`
specific to their compositions. Each gallery record requires:

- `src`: its repository-relative image path;
- `alt`: a concise description of what is visible;
- `caption`: useful visible context for every visitor.

Do not repeat nearby marketing copy verbatim. If an image is intentionally
decorative, make that decision in the renderer; do not use a blank catalog alt
field to bypass validation.

## Controlled statuses

Use exactly one:

```text
Concept
In Development
Announced
Coming Soon
Early Access
Released
On Hold
Legacy
```

Do not use `Released` for a fictional demonstration unless the surrounding
catalog disclosure remains unambiguous. Human review is required before launch.

## Path and URL rules

- Asset paths are repository-relative, such as
  `images/games/signal-orchard/card.svg`; do not start them with `/`.
- Required artwork must be local. The validator checks that referenced files
  exist.
- External actions accept only `http://` and `https://`; `javascript:`, data
  URLs, and malformed links are discarded.
- Image load failures switch to an accessible local-style “Signal Lost”
  fallback while retaining the catalog-authored alternative text.
