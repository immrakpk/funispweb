# Browser smoke test

Run from a local HTTP server and repeat against the deployed URL. Record browser,
OS, viewport, date, pass/fail, and issue link. Minimum matrix:

- current Chrome or Chromium;
- current Firefox;
- current Edge;
- mobile Chromium emulation at 320 and 375 CSS pixels;
- Safari/macOS and Safari/iOS when Apple hardware is available.

Test widths: 320, 375, 768, 1024, 1440, and 1920 CSS pixels.

## Site-wide

- [ ] Home, Games, Contact, Privacy, validator, custom 404, and a direct game URL
  load with no uncaught console errors or mixed content.
- [ ] Header and footer links work; the current page is identified.
- [ ] Skip link and visible focus work. Mobile navigation manages focus and
  Escape.
- [ ] No horizontal page overflow occurs at any target width or 200% zoom.
- [ ] The current year is correct; without JavaScript, essential copy and contact
  links remain.
- [ ] Motion defaults to the OS preference, toggles immediately, persists after
  reload, and pauses when the tab is hidden.
- [ ] Temporarily break one image path in developer tools; the fallback appears
  without losing the image's accessible name.

## Home

- [ ] Featured data comes from JSON; previous/next/pause work and controls disable
  when only one featured record is supplied.
- [ ] Automatic rotation is slow, pauses on hover/focus, and stops with reduced
  motion.
- [ ] World, development, genre, and platform statistics equal JSON-derived
  values.
- [ ] Six preview cards link to valid details.
- [ ] Every genre link opens the matching catalog filter.
- [ ] Upcoming rows contain only forming-world statuses and valid detail links.

## Catalog

- [ ] Initial page shows 8 cards and an accurate total.
- [ ] Search matches title, tagline/description, genre, platform, tag, and
  developer; input is debounced.
- [ ] Genre, platform, and status filters derive from JSON and combine.
- [ ] Active filters appear as removable chips; Clear Filters resets to page 1.
- [ ] Every sort mode produces the expected order.
- [ ] Page sizes 8, 12, and 20 work. First, previous, numbered, next, and last
  controls have correct current/disabled behavior.
- [ ] An out-of-range page query clamps safely; unsupported query values are
  discarded.
- [ ] Filters/search/page/size survive a copied URL and browser Back/Forward.
- [ ] A no-results combination shows the authored empty state and reset action.
- [ ] Surprise Me opens one game from the currently displayed page.

## Game detail

- [ ] `game.html?id=<slug>` and `game.html?slug=<slug>` resolve the intended game.
- [ ] Hero, cover, full description, genres, platforms, release/status, developer,
  publisher, modes, features, rating, accessibility, requirements, gallery, and
  related games render when supplied.
- [ ] Trailer, website, download, and store actions appear only for valid supplied
  HTTP(S) URLs and external links open safely.
- [ ] Page title, description, canonical, Open Graph values, and VideoGame JSON-LD
  update for the selected record.
- [ ] Missing/unknown IDs show “World Not Found,” recovery links, and no stale
  related-game section.

## Contact and errors

- [ ] Contact topic query (`?topic=developer-submission`) preselects correctly.
- [ ] Required fields and email syntax use native accessible validation.
- [ ] Subject preview and character count update; generated mailto percent-encodes
  name, reply email, message, ampersands, and line breaks.
- [ ] Copy states no data is transmitted/stored by the site; direct email remains.
- [ ] Simulate missing JSON, HTTP error, invalid JSON, empty games, and one malformed
  optional URL. Each case produces a readable recovery state rather than a blank
  screen.
- [ ] A deeply nested nonexistent path displays the fully styled themed 404,
  loads its artwork, and keeps the Home, Games, and Contact actions working.

## Maintenance checks

```bash
npm run validate
npm test
```

- [ ] Both commands exit zero at the exact commit being deployed.
- [ ] `validate.html` reports the same catalog/game/artwork state.
- [ ] All concept metadata and the privacy draft received human approval.
