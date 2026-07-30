# Accessibility decisions and checks

Accessibility is part of the architecture rather than a visual override. The
target is WCAG 2.2 AA behavior where applicable; this document is an engineering
record, not a certification.

## Implemented decisions

- Every page has a visible-on-focus skip link, header navigation, main landmark,
  logical headings, and footer.
- Navigation uses links and a native menu button. The mobile menu reports
  `aria-expanded`, moves focus into the open panel, traps Tab within its temporary
  navigation context, closes with Escape/outside activation, and returns focus.
- Focus uses a high-contrast two-ring token and is never represented by glow
  alone.
- Search, filter, sort, page-size, and contact fields use persistent native
  labels. Touch targets increase on coarse pointers.
- Result totals and asynchronous states use polite live regions; fatal catalog
  states use alerts. Loading containers report `aria-busy`.
- Pagination uses native buttons with first/previous/numbered/next/last labels,
  `aria-current="page"`, and real disabled states.
- Game cards work without hover. Card, cover, hero, and gallery descriptions
  come from the catalog; gallery scenes also have visible captions. Purely
  atmospheric background images and canvas are decorative.
- Failed game art receives a non-empty visual “Signal Lost” fallback while
  retaining the original image alt text.
- Status, success, warning, and error states include words or symbols, not only
  color.
- The contact composer uses native constraint validation and clearly states that
  it opens an email application; direct mail links remain available.
- Motion follows `prefers-reduced-motion`, has an explicit stored toggle, disables
  looping CSS effects, stops featured rotation, and pauses offscreen/hidden canvas
  work.
- `prefers-contrast: more`, Windows forced-colors, and print treatments are
  present.
- Core identity, navigation, email, privacy text, and page context remain usable
  without JavaScript. Dynamic catalog areas provide `noscript` guidance.

## Keyboard test

For every page:

1. Reload and press Tab. Confirm **Skip to main content** appears and moves focus.
2. Continue through navigation in visual order. Focus must never disappear behind
   the sticky header.
3. At a mobile viewport, open the menu with Enter and Space, cycle Tab and
   Shift+Tab, press Escape, and confirm focus returns to the toggle.
4. On `games.html`, type `/` outside a field to focus search. Operate every select,
   remove chips, clear filters, select each pagination edge, and activate a card.
5. On the home page, operate previous, next, and pause. Leave focus inside the
   stage briefly and confirm it does not auto-advance.
6. On a detail page, reach every present trailer, website, store, and related-game
   link. Missing URLs must create no focusable control.
7. On contact, submit empty, correct the announced fields, and generate a mailto
   using only the keyboard.

## Screen reader test

Use at least NVDA + Firefox or Chrome on Windows, VoiceOver + Safari on macOS/iOS,
or TalkBack + Chrome on Android:

- Navigate by landmarks and headings; confirm one clear page-level heading.
- Confirm card titles and actions announce useful names without duplicated
  decorative links.
- On a game detail page, confirm the hero, cover, and both gallery scenes have
  useful accessible names and that each gallery caption is visible.
- Change search/filter state and listen for a concise result-count update.
- Confirm the current pagination page and disabled edge controls.
- Load an unknown direct game ID and confirm the error and recovery links.
- Confirm contact character count/subject preview do not interrupt typing.

## Visual and motion test

- Zoom to 200% at 1280 CSS pixels and to 400% where supported. Content must reflow
  without two-dimensional scrolling except intrinsically wide media.
- Check text spacing overrides and browser minimum font-size behavior.
- Test default, `prefers-contrast: more`, forced-colors, and common color-vision
  simulations.
- Enable operating-system reduced motion before first visit; then test both
  explicit motion-toggle states and persistence after reload.
- Background motion must never prevent reading, capture input, or flash more than
  three times per second.

## Browser notes

The manual matrix is current Chrome/Chromium, Firefox, Edge, and mobile Chromium
emulation. Safari still requires a real Apple-device check. In particular,
confirm `color-mix()`, SVG display, sticky positioning, mailto launch, focus after
the mobile menu closes, and local-storage behavior in Private Browsing. Visual
effects are enhancements; missing `IntersectionObserver`, `ResizeObserver`,
storage, or canvas support must leave content available.

Record the browser/OS versions, date, issues, and retest evidence in the pull
request or release notes. Automated unit tests do not replace these checks.
