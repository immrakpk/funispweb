# Add or update a game

One JSON edit and one artwork folder drive every game view. Do not add a card,
filter option, featured record, or detail page to HTML.

## Workflow

1. **Create a unique slug.** Use lowercase ASCII letters, numbers, and hyphens,
   for example `clockwork-comet`. Use the same stable value for `id` and `slug`
   unless there is a deliberate migration reason.
2. **Create the image directory:** `images/games/clockwork-comet/`.
3. **Add the artwork.** Supply `card` at 4:5, `cover` at 2:3, `hero` at 16:9,
   and optional 16:9 gallery images. SVG, AVIF, WebP, optimized PNG, and
   optimized JPEG are acceptable. Keep visible titles in HTML rather than art.
   Write composition-specific alt text for the three primary images and pair
   every gallery path with descriptive alt text plus a concise visible caption.
4. **Add one object to `data/games.json`.** Its position is the source order;
   `priority` and sorting rules control most rendered order.
5. **Validate JSON and files:** run `npm run validate` and `npm test`. A trailing
   comma makes JSON invalid.
6. **Preview through HTTP:** run `python3 -m http.server 8000`, then inspect the
   home page, catalog, and direct
   `game.html?id=clockwork-comet` URL.
7. **Check filters and pagination.** Search title, tagline, developer, tags, a
   genre, and a platform. Test 8, 12, and 20 items per page.
8. **Check the detail view.** Confirm cover, hero, gallery, related games, facts,
   alt text, and that no action appears for a missing external link.
9. **Commit and push** the JSON and all referenced art together.
10. **Confirm deployment.** Open the production direct URL in a private window,
    verify artwork requests return 200, and repeat the relevant smoke checks.

The same preflight is available without Node at `validate.html` when the project
is served over HTTP.

## Copy-ready record

Replace every example value. Keep all required fields even when an array has only
one value.

```json
{
  "id": "clockwork-comet",
  "slug": "clockwork-comet",
  "title": "Clockwork Comet",
  "tagline": "Repair tomorrow before the orbit closes.",
  "shortDescription": "A concise one-sentence card and metadata summary.",
  "description": "A complete, human-reviewed description for the detail page.",
  "developer": "Example Studio",
  "publisher": "FunISP",
  "genres": [
    "Adventure",
    "Puzzle"
  ],
  "platforms": [
    "Windows"
  ],
  "playerModes": [
    "Single Player"
  ],
  "status": "Announced",
  "releaseDate": null,
  "announcementDate": "2026-07-29",
  "featured": false,
  "priority": 50,
  "coverImage": "images/games/clockwork-comet/cover.svg",
  "coverImageAlt": "Clockwork Comet cover art showing a mechanic silhouetted against a brass comet engine.",
  "heroImage": "images/games/clockwork-comet/hero.svg",
  "heroImageAlt": "Wide Clockwork Comet artwork showing a mechanic repairing gears along a comet's glowing tail.",
  "thumbnailImage": "images/games/clockwork-comet/card.svg",
  "thumbnailImageAlt": "Clockwork Comet card art showing a mechanic holding a bright timing gear.",
  "gallery": [
    {
      "src": "images/games/clockwork-comet/gallery-01.svg",
      "alt": "The mechanic bridges two broken clockwork rings as the comet approaches a planet.",
      "caption": "Repairing the outer timing ring before orbital entry."
    },
    {
      "src": "images/games/clockwork-comet/gallery-02.svg",
      "alt": "A compact workshop unfolds across the comet's brass core beneath a field of stars.",
      "caption": "The traveling workshop opens between missions."
    }
  ],
  "trailerUrl": "",
  "websiteUrl": "",
  "storeLinks": [],
  "accentColor": "#71ECF2",
  "secondaryColor": "#DF68AA",
  "tags": [
    "Time Loops",
    "Mechanical Worlds"
  ],
  "features": [
    "A specific player-facing feature",
    "A second distinct feature",
    "A third useful feature"
  ],
  "ageRating": "Rating Pending",
  "accessibility": [
    "Remappable controls",
    "Adjustable text size",
    "Reduced camera motion"
  ],
  "systemRequirements": {
    "summary": "Human-reviewed requirements or a concise platform note."
  }
}
```

For a store entry:

```json
{
  "label": "Steam",
  "url": "https://store.steampowered.com/app/real-id/",
  "platform": "Windows"
}
```

Never publish placeholder storefronts, invented awards, fake review quotes, or
unconfirmed dates. Empty links should remain empty so the renderer omits their
buttons.

## Updating and removing

- Changing copy, status, priority, feature state, categories, or art paths needs
  only a JSON edit.
- Keep an established `id` and `slug` stable so shared URLs do not break.
- To remove a game, remove its JSON object first and validate. Delete its art
  folder only after confirming no other record references those files.
- If a slug must change, update the image folder and all paths together. Arrange
  a redirect outside this static project if old public links matter.
