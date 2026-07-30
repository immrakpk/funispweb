# VS Code AI Build Instructions: FunISP Games Showcase Website

## 1. Mission

Build a complete, production-quality static website for:

**FunISP**
**Domain:** `funisp.com`
**Public contact:** `support@funisp.com`

FunISP is a game publishing company. The website will showcase games published, developed, co-developed, incubated, or supported by FunISP.

The site must feel like a transmission from a sophisticated gaming future:

* Dark
* Neon-lit
* Cyberpunk-inspired
* Game-oriented
* Premium
* Animated
* Mysterious without becoming confusing
* Professional enough to represent a real publishing company
* Fast enough to run smoothly on ordinary laptops and mobile devices

This must not resemble a generic Bootstrap portfolio, SaaS landing page, or template marketplace theme.

The experience should feel like entering a digital game archive, orbital arcade, or publisher command center.

---

# 2. Critical Architecture Rule

The entire game catalog must be driven by a single JSON file.

Required primary data file:

```text
/data/games.json
```

Adding, removing, modifying, reordering, featuring, or categorizing a game must require editing the JSON file only.

Do not hardcode individual games into HTML.

The JavaScript application must:

1. Load `data/games.json`.
2. Validate its structure.
3. Render the game cards.
4. Generate filters dynamically.
5. Generate platform badges dynamically.
6. Generate genre filters dynamically.
7. Generate pagination dynamically.
8. Populate featured-game areas dynamically.
9. Render game detail views dynamically.
10. Handle missing or malformed optional fields gracefully.

The site must continue working when the catalog grows from 20 games to hundreds of games.

---

# 3. Technology Constraints

Use a straightforward static architecture suitable for GitHub Pages.

Preferred stack:

* Semantic HTML5
* Modern CSS
* Vanilla JavaScript using ES modules
* JSON
* SVG
* WebP, AVIF, or optimized PNG/JPEG where appropriate

Do not introduce a backend.

Do not require:

* Node.js on the production server
* Databases
* Server-side rendering
* PHP
* Python services
* Authentication services
* Paid APIs
* Proprietary UI frameworks
* Runtime package installation

A lightweight development server may be documented for local testing because browsers may restrict JSON loading from `file://`.

The final deployment must work on GitHub Pages as static files.

Avoid unnecessary frameworks. The visual quality must come from thoughtful architecture, CSS, motion design, typography, artwork, and interaction rather than framework weight.

---

# 4. Required Project Structure

Create a clean repository structure similar to:

```text
/
├── index.html
├── games.html
├── contact.html
├── privacy.html
├── 404.html
├── CNAME
├── README.md
├── data/
│   └── games.json
├── css/
│   ├── reset.css
│   ├── tokens.css
│   ├── base.css
│   ├── layout.css
│   ├── components.css
│   ├── animations.css
│   ├── responsive.css
│   └── accessibility.css
├── js/
│   ├── app.js
│   ├── catalog.js
│   ├── filters.js
│   ├── pagination.js
│   ├── game-details.js
│   ├── particles.js
│   ├── navigation.js
│   ├── contact.js
│   ├── theme-effects.js
│   └── utils.js
├── images/
│   ├── brand/
│   ├── backgrounds/
│   ├── games/
│   │   ├── game-01/
│   │   ├── game-02/
│   │   └── ...
│   ├── icons/
│   └── social/
├── fonts/
│   └── README.md
├── docs/
│   ├── catalog-schema.md
│   ├── adding-a-game.md
│   ├── deployment.md
│   ├── design-system.md
│   └── accessibility.md
└── tests/
    ├── catalog-validation.test.js
    ├── pagination.test.js
    ├── filters.test.js
    └── smoke-test.md
```

The exact division may be refined, but do not collapse the entire implementation into one enormous HTML, CSS, or JavaScript file.

---

# 5. Brand Direction

## 5.1 FunISP Identity

Create an original visual identity for FunISP.

The brand should suggest:

* Independent imagination
* New game worlds
* Player-first publishing
* Experimental game mechanics
* Technical sophistication
* Creative freedom
* A publisher that is small, ambitious, and unafraid of unusual ideas

Avoid copying visual elements from existing gaming companies.

Create a text-based FunISP logo treatment and an optional original SVG emblem.

Possible emblem concepts:

* A portal made from fragmented pixels
* An abstract game cartridge core
* A neon signal beacon
* A stylized “F” built from interconnected digital paths
* A miniature world orbiting a central play symbol

The logo must remain legible at favicon, navigation, footer, and hero sizes.

## 5.2 Suggested Brand Language

Possible short phrases include:

* **Publishing Worlds Worth Entering**
* **Small Signals. Infinite Worlds.**
* **Games From Beyond the Expected**
* **Independent Worlds, Fully Powered**
* **Play Outside the Known Map**

Choose one strong primary tagline and use the others sparingly.

Do not clutter every section with marketing slogans.

---

# 6. Visual Design System

## 6.1 Overall Style

Use a premium dark interface with carefully controlled neon accents.

The design should combine:

* Deep black-blue backgrounds
* Layered translucent panels
* Fine luminous borders
* Subtle gradients
* Soft glow effects
* Grid or circuit patterns
* Sparse particle fields
* Holographic highlights
* Angular but readable geometry
* Game-poster artwork
* High contrast typography
* Generous spacing

The interface must not become a carnival of random colors.

Use one primary neon family and one or two controlled supporting accents.

Example direction:

```css
--color-space-black: #05070d;
--color-panel: #0b1020;
--color-panel-elevated: #11182b;
--color-text-primary: #f5f7ff;
--color-text-muted: #9ca8c7;
--color-neon-primary: #34f5ff;
--color-neon-secondary: #8e5cff;
--color-neon-accent: #ff3ea5;
--color-success: #52ff9a;
--color-warning: #ffd166;
--color-danger: #ff5d73;
```

These are suggestions, not mandatory final values.

## 6.2 Central Design Tokens

All major colors, typography, spacing, shadows, radii, animation speeds, and breakpoints must be defined as reusable CSS custom properties.

Do not scatter raw values across the codebase without reason.

Create tokens for:

* Background layers
* Surface layers
* Border intensity
* Glow intensity
* Text hierarchy
* Spacing
* Container widths
* Card dimensions
* Motion duration
* Motion easing
* Header height
* Z-index layers
* Focus indicators

## 6.3 Typography

Use modern, commercially safe, locally hosted, system, or appropriately licensed fonts.

Suggested typography behavior:

* Display font for titles and section labels
* Highly readable sans-serif font for body text
* Optional monospaced font for metadata, game IDs, release states, and interface labels

Do not sacrifice readability for futuristic styling.

Use uppercase micro-labels carefully.

---

# 7. Pages

## 7.1 Home Page

The home page must contain:

1. Futuristic navigation
2. Hero section
3. Animated atmospheric background
4. Featured game presentation
5. Selected game catalog cards
6. Publishing philosophy
7. FunISP identity section
8. Genre or universe explorer
9. Upcoming releases area
10. Call to explore all games
11. Contact callout
12. Professional footer

### Hero Requirements

The hero must immediately communicate that FunISP publishes games.

Include:

* FunISP logo
* Strong headline
* Short supporting text
* Primary action: `Explore Games`
* Secondary action: `Contact FunISP`
* Featured game art or rotating game visual
* Lightweight particles or digital fragments
* Subtle animated grid, star field, energy trail, or portal effect

Avoid giant meaningless text that pushes all useful content below the fold.

### Featured Game Stage

Create a dramatic featured game component powered by JSON.

It may include:

* Large landscape artwork
* Game logo or title
* Short description
* Genre
* Platforms
* Release status
* Release date
* Trailer button when a trailer URL exists
* Game detail button
* Animated scan lines or holographic framing

More than one game may have `"featured": true`.

The featured stage may rotate between featured games, but:

* It must not rotate too quickly.
* Users must be able to control it.
* It must pause when hovered or focused.
* It must respect reduced-motion preferences.

## 7.2 Games Catalog Page

Create a complete games catalog.

Required features:

* JSON-driven game grid
* At least 20 dummy games
* Search
* Genre filtering
* Platform filtering
* Release-status filtering
* Sorting
* Pagination
* Results count
* Empty-state design
* Clear-filters action
* Responsive card layout
* URL query-state support where practical

Suggested sorting modes:

* Featured
* Newest
* Oldest
* Title A–Z
* Title Z–A
* Coming Soon
* Released

Pagination must be real pagination, not decorative buttons.

Default:

```text
8 games per page
```

Also support an optional page-size control:

* 8
* 12
* 20

Pagination must handle:

* First page
* Previous page
* Numbered pages
* Next page
* Last page
* Current page indication
* Disabled states
* Keyboard navigation
* Screen-reader labels

Changing a filter must return the catalog to page 1.

## 7.3 Game Detail Experience

Create an individual game presentation experience generated from JSON.

This may be implemented using either:

* A reusable `game.html?id=game-slug` page
* A route-like query parameter
* A progressive modal with a directly accessible fallback

A proper page-based or URL-addressable solution is preferred.

Each game detail view should support:

* Hero artwork
* Cover artwork
* Title
* Tagline
* Full description
* Genres
* Platforms
* Release date
* Release status
* Developer
* Publisher
* Player modes
* Feature list
* Media gallery
* Trailer
* Store links
* External website
* Age-rating placeholder
* Accessibility information
* System requirement summary when relevant
* Related games
* Back-to-catalog action

Do not render buttons for missing links.

## 7.4 Contact Page

Create a professional but game-themed contact page.

Primary email:

```text
support@funisp.com
```

The page should explain what kinds of messages FunISP welcomes.

Suggested categories:

* Player support
* Game bug reports
* Business inquiries
* Press and media
* Creator or developer submissions
* Partnership discussions
* Accessibility feedback
* Website problems
* General questions

Create clickable email actions using `mailto:`.

Provide subject-prefilled links such as:

```text
mailto:support@funisp.com?subject=FunISP%20Player%20Support
```

Because this is a static website, do not create a fake form that claims to submit messages to a nonexistent backend.

You may include a contact form-style composer that:

1. Lets the visitor select a topic.
2. Enter a name.
3. Enter a reply email.
4. Enter a message.
5. Builds a properly encoded `mailto:` link.
6. Opens the visitor’s email client.
7. Clearly states that no data is transmitted or stored by the website.

Also provide a simple direct-email button as the reliable fallback.

### Contact Page Visual Concept

Design the contact page as a **Transmission Terminal** or **Signal Console**.

Possible UI language:

* `Open Transmission`
* `Select Channel`
* `Player Support Channel`
* `Publishing and Partnership Channel`
* `Message Payload`
* `Launch Email Client`

Keep the actual wording understandable. The interface may be playful, but users must never wonder how to contact the company.

Include expected-response wording without making a rigid promise, for example:

> Messages are reviewed as availability permits. Include the game title, platform, and a clear description when requesting player support.

Do not claim 24/7 support.

## 7.5 Privacy Page

Create a simple privacy page explaining:

* The static site does not require accounts.
* The website itself does not intentionally store contact-form messages.
* Contact messages are handled through the visitor’s email application.
* GitHub Pages or linked third-party services may have their own technical logging.
* External storefronts and video platforms have separate privacy policies.
* The policy must be reviewed by a human before production publication.

Do not invent legally binding claims.

## 7.6 Custom 404 Page

Create a themed 404 page.

Concept:

```text
WORLD NOT FOUND
The coordinates point beyond the published map.
```

Provide buttons to:

* Return home
* Explore games
* Contact support

Use lightweight visual effects, not an enormous dependency.

---

# 8. Game Catalog JSON Schema

Create at least 20 original dummy games.

Every dummy game must have a distinct:

* Name
* Genre identity
* Description
* Visual theme
* Color treatment
* Artwork
* Gameplay premise

Do not create 20 near-identical science-fiction shooters.

Use a variety of genres:

* Puzzle
* Strategy
* Racing
* Roguelite
* Cozy
* Action
* Tactical
* Rhythm
* Simulation
* Adventure
* Survival
* Card battler
* Platformer
* Multiplayer party
* Narrative
* Tower defense
* Exploration
* Sports-inspired
* Builder
* Arcade

Suggested JSON structure:

```json
{
  "siteVersion": "1.0.0",
  "updatedAt": "2026-07-29",
  "games": [
    {
      "id": "neon-drift-protocol",
      "slug": "neon-drift-protocol",
      "title": "Neon Drift Protocol",
      "tagline": "Outrun the city before it rewrites the road.",
      "shortDescription": "A precision arcade racer through a city that rebuilds itself during every lap.",
      "description": "A longer game description suitable for the detail page.",
      "developer": "FunISP Studio",
      "publisher": "FunISP",
      "genres": [
        "Racing",
        "Arcade"
      ],
      "platforms": [
        "Windows",
        "Linux"
      ],
      "playerModes": [
        "Single Player",
        "Online Multiplayer"
      ],
      "status": "Coming Soon",
      "releaseDate": null,
      "announcementDate": "2026-07-29",
      "featured": true,
      "priority": 10,
      "coverImage": "images/games/neon-drift-protocol/cover.svg",
      "heroImage": "images/games/neon-drift-protocol/hero.svg",
      "thumbnailImage": "images/games/neon-drift-protocol/card.svg",
      "gallery": [
        "images/games/neon-drift-protocol/gallery-01.svg",
        "images/games/neon-drift-protocol/gallery-02.svg"
      ],
      "trailerUrl": "",
      "websiteUrl": "",
      "storeLinks": [],
      "accentColor": "#34f5ff",
      "secondaryColor": "#8e5cff",
      "tags": [
        "High Speed",
        "Procedural Tracks",
        "Synthwave"
      ],
      "features": [
        "Roads that reconstruct during races",
        "Vehicle ability combinations",
        "Solo and competitive modes"
      ],
      "ageRating": "Rating Pending",
      "accessibility": [
        "Remappable controls",
        "Reduced flash mode",
        "Color-independent race indicators"
      ]
    }
  ]
}
```

## 8.1 Required Fields

Every game must include:

* `id`
* `slug`
* `title`
* `tagline`
* `shortDescription`
* `description`
* `developer`
* `publisher`
* `genres`
* `platforms`
* `playerModes`
* `status`
* `featured`
* `priority`
* `coverImage`
* `heroImage`
* `thumbnailImage`
* `accentColor`
* `secondaryColor`
* `tags`
* `features`

## 8.2 Optional Fields

Optional fields may include:

* `releaseDate`
* `announcementDate`
* `gallery`
* `trailerUrl`
* `websiteUrl`
* `storeLinks`
* `ageRating`
* `accessibility`
* `systemRequirements`
* `awards`
* `pressQuotes`
* `socialLinks`
* `demoAvailable`
* `downloadUrl`

The renderer must tolerate missing optional fields.

## 8.3 Status Values

Use controlled values:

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

Use human-readable badges with distinct but accessible styling.

---

# 9. Required Dummy Game Catalog

Create at least 20 original dummy titles.

The following names may be used, refined, or replaced with equally original concepts:

1. Neon Drift Protocol
2. Cairnfall
3. RippleShot
4. Veilshot
5. Signal Orchard
6. Last Train to Helix
7. Moonvault Keepers
8. Static Bloom
9. Ember Circuit
10. Echo Harbor
11. Null Garden
12. Glass Titan
13. Tiny Kingdoms, Loud Wars
14. Orbit Chef
15. Threadbound Tactics
16. Ghost Frequency
17. Chrome Caravan
18. Mosslight Station
19. Hexwake
20. Lanterns of the Deep
21. Pocket Planet Foundry
22. Skyrail Syndicate
23. Starless Courier
24. Circuit Familiar

Use at least 20 in the initial JSON catalog.

Each entry must feel like a plausible separate game rather than filler text.

---

# 10. Artwork Generation Requirements

## 10.1 General Rule

Generate original visual assets for all dummy games.

All generated assets must be stored under:

```text
/images/games/<game-slug>/
```

At minimum, each dummy game needs:

```text
card.svg
cover.svg
hero.svg
```

Recommended dimensions and aspect ratios:

* Card art: 4:5
* Cover art: 2:3
* Hero art: 16:9
* Gallery art: 16:9

Because the coding environment may not have access to a raster image-generation service, create sophisticated original SVG artwork programmatically.

Do not use empty boxes, gray placeholders, random gradients, or identical template art with only the title changed.

Each game’s SVG artwork must include a distinctive composition based on its gameplay theme.

Examples:

* Racing game: luminous track arcs and vehicle silhouette
* Cozy space game: tiny glowing kitchen inside an orbital station
* Tactical game: holographic battlefield tiles
* Underwater exploration game: lantern-lit ruins and deep-sea silhouettes
* Puzzle game: fragmented geometric structures
* Train game: mechanical locomotive components and vapor trails
* Fantasy builder: miniature illuminated kingdoms
* Rhythm game: waveform architecture and reactive rings

Artwork must remain lightweight.

Reuse shared patterns thoughtfully, but every game must have its own:

* Silhouette language
* Accent colors
* Composition
* Motifs
* Background geometry
* Visual focal point

## 10.2 Image Generation Manifest

Create:

```text
/images/image-prompts.json
```

For each game, include professional prompts that could later be sent to an image-generation model.

Each prompt record should include:

```json
{
  "gameId": "neon-drift-protocol",
  "cardPrompt": "...",
  "heroPrompt": "...",
  "galleryPrompts": [
    "...",
    "..."
  ],
  "negativePrompt": "logos, watermarks, copyrighted characters, illegible text",
  "visualKeywords": [
    "cyber racing",
    "reconfiguring city",
    "electric cyan",
    "violet atmosphere"
  ]
}
```

Do not put important text inside generated artwork. Titles and labels must remain HTML overlays whenever possible.

## 10.3 Brand Assets

Also create:

* FunISP SVG logo
* Favicon SVG
* Open Graph fallback image
* Abstract hero background
* Contact-terminal background
* 404 illustration
* Minimal platform icons or use accessible text badges

Do not download or copy copyrighted game art.

---

# 11. Game Card Design

Each game card should include:

* Artwork
* Title
* Short description
* Genre
* Platform badges
* Release status
* Optional release date
* Detail action
* Accent color based on JSON
* Hover and keyboard-focus states

Optional visual behavior:

* Slight 3D tilt
* Luminous edge tracing
* Artwork parallax
* Scan-line reveal
* Animated status indicator
* Holographic glare

Effects must remain restrained.

Do not make the card move excessively under the pointer.

Each card must work fully without hover because mobile devices do not have hover.

The card title and action must remain readable when imagery fails.

---

# 12. Search and Filtering

Search must examine:

* Title
* Tagline
* Description
* Genres
* Platforms
* Tags
* Developer

Search must be:

* Case-insensitive
* Whitespace tolerant
* Debounced
* Fast for hundreds of entries

Filters must be derived from JSON values, not manually duplicated in JavaScript.

Selected filters should be visible as removable chips.

The page should show messages such as:

```text
Showing 8 of 24 games
```

For no results:

```text
NO SIGNALS FOUND
No published worlds match the current coordinates.
```

Provide a clear reset button.

---

# 13. Navigation

Create a responsive navigation system containing:

* Home
* Games
* About or Publishing
* Contact

Optional:

* A small `Explore` call-to-action
* A catalog count
* A subtle sound-control icon only if sound is implemented

Requirements:

* Sticky or intelligently fixed navigation
* Mobile menu
* Keyboard accessible
* Escape key closes menus
* Focus is managed correctly
* Active page is indicated
* Navigation remains readable over animated backgrounds

---

# 14. Motion and Particle Effects

Create lightweight visual effects without large animation frameworks.

Possible effects:

* Canvas particle field
* Floating pixel fragments
* Slow star movement
* Grid pulses
* Energy arcs
* Pointer-reactive ambient glow
* Card border shimmer
* Section reveal animations
* Digital noise overlays
* Occasional scan lines
* Hero portal drift

Strict rules:

* Effects must not interfere with reading.
* Effects must not block pointer events.
* Effects must pause or reduce when the tab is hidden.
* Effects must scale down on low-power devices.
* Effects must respect `prefers-reduced-motion`.
* Effects must not create rapid flashes.
* Avoid continuous high CPU or GPU usage.
* Use `requestAnimationFrame` responsibly.
* Cap particle density based on viewport size.
* Pause canvas animation when offscreen where practical.

Create a user-facing motion toggle if effects are significant.

Store the preference locally.

---

# 15. Optional Audio Atmosphere

Do not autoplay music or sound.

A tiny optional UI sound system may be included for:

* Button hover
* Interface confirmation
* Catalog transition

It must:

* Start muted
* Require explicit user activation
* Include a visible mute control
* Remember the user’s choice
* Use original or properly licensed audio
* Be easy to remove

Audio is optional and must not delay core completion.

---

# 16. Responsive Design

Support:

* Small phones
* Large phones
* Tablets
* Laptops
* Desktop monitors
* Ultrawide screens

Suggested layout behavior:

* Mobile: one-column cards
* Small tablet: two columns
* Desktop: three or four columns
* Wide desktop: four or five columns where cards remain readable

Do not make body text span the entire width of ultrawide screens.

Use responsive container limits.

Test at minimum:

```text
320px
375px
768px
1024px
1440px
1920px
```

No horizontal overflow is acceptable.

---

# 17. Accessibility

Accessibility is a core requirement, not a final polishing task.

Implement:

* Semantic landmarks
* Logical heading hierarchy
* Keyboard navigation
* Visible focus states
* Skip-to-content link
* Accessible pagination
* Accessible dialogs if used
* Proper button and link elements
* Form labels
* Screen-reader status updates for filter results
* Sufficient color contrast
* Reduced-motion support
* Descriptive alternative text
* Decorative-image handling
* Error messages that are not color-only
* Touch targets of practical size

Neon styling must never reduce legibility.

Avoid placing critical text directly inside artwork.

---

# 18. Performance Requirements

Target a fast static experience.

Requirements:

* No unnecessary third-party JavaScript
* No giant animation libraries
* Lazy-load below-the-fold imagery
* Preload only essential assets
* Use responsive images where appropriate
* Minimize layout shifts
* Keep particle systems efficient
* Compress assets
* Avoid unused CSS
* Cache-friendly file organization
* Use `defer` or ES modules appropriately
* Provide width and height or aspect ratio for images

Reasonable goals:

* Lighthouse Performance: 90 or higher
* Lighthouse Accessibility: 95 or higher
* Lighthouse Best Practices: 90 or higher
* Lighthouse SEO: 90 or higher

Document any justified exceptions.

---

# 19. SEO and Social Sharing

Create:

* Unique page titles
* Meta descriptions
* Canonical URL placeholders
* Open Graph metadata
* Social preview image
* Twitter/X card metadata
* `robots.txt`
* `sitemap.xml`
* JSON-LD organization data
* JSON-LD video-game data where practical
* Proper favicon links
* Theme-color metadata

Use:

```text
https://funisp.com/
```

as the intended production domain.

Do not expose dummy game pages to search engines as actual released products without clearly marking them as concepts or sample catalog entries during development.

Include a launch checklist for replacing dummy metadata.

---

# 20. GitHub Pages Deployment

Prepare the repository for GitHub Pages.

Create:

```text
CNAME
```

with:

```text
funisp.com
```

Document:

1. How to push the repository to GitHub.
2. How to enable GitHub Pages.
3. Which branch and folder to publish.
4. How the custom domain is configured.
5. The need to configure DNS records with the domain provider.
6. How HTTPS enforcement is enabled after DNS validation.
7. How to test relative asset paths.
8. How to avoid paths that break under GitHub Pages.
9. How to preview locally before deployment.

Use relative paths wherever practical.

Do not assume the repository name will always be the domain name.

---

# 21. Catalog Update Workflow

Create a document:

```text
/docs/adding-a-game.md
```

It must explain the exact workflow:

1. Create a unique slug.
2. Create the game image directory.
3. Add card, cover, hero, and optional gallery images.
4. Add the new game object to `data/games.json`.
5. Validate JSON.
6. Preview locally.
7. Check filters and pagination.
8. Check game details.
9. Commit and push.
10. Confirm the deployed page.

Provide a copy-ready JSON game template.

Also create a simple browser-based development validator or Node-free validation page where practical.

A command-line validation script may additionally be included, but the runtime website must not depend on Node.js.

---

# 22. Error Handling

The website must handle:

* Missing JSON file
* Invalid JSON
* Empty catalog
* Missing images
* Broken optional URLs
* Unknown game IDs
* Unsupported filter query values
* Out-of-range page numbers
* Network loading errors
* JavaScript disabled

When the JSON cannot load, show a styled and understandable error panel rather than an empty page.

Example:

```text
CATALOG SIGNAL INTERRUPTED
The game archive could not be loaded. Refresh the page or contact support if the problem continues.
```

Provide a fallback link to:

```text
mailto:support@funisp.com
```

---

# 23. Progressive Enhancement

Core navigation, contact information, company identity, and basic page content must remain available even if JavaScript fails.

The dynamic catalog may require JavaScript, but the page must not become a blank black screen.

Provide a meaningful `<noscript>` message.

---

# 24. Quality Rules for the AI

The AI implementing this project must follow these rules:

1. Do not build a mockup-only project.
2. Do not leave core features as TODO comments.
3. Do not create fake buttons.
4. Do not create links that lead nowhere unless clearly marked as unavailable.
5. Do not hardcode the 20 games into the HTML.
6. Do not use copied game art.
7. Do not use copyrighted characters or franchise names.
8. Do not create 20 identical gradient placeholders.
9. Do not use lorem ipsum.
10. Do not claim the dummy games are released products.
11. Do not add analytics or tracking without explicit approval.
12. Do not add a backend.
13. Do not depend on a contact-form service.
14. Do not autoplay sound.
15. Do not ignore reduced-motion settings.
16. Do not sacrifice usability for visual effects.
17. Do not create inaccessible custom controls where native controls work.
18. Do not place all logic into one JavaScript file.
19. Do not expose secrets, API keys, or credentials.
20. Do not finish until the project runs locally and its relative paths work.

---

# 25. Testing Requirements

Create tests or repeatable verification for:

## Catalog

* JSON loads successfully.
* All required fields exist.
* All IDs are unique.
* All slugs are unique.
* Referenced local image paths exist.
* Genres render correctly.
* Platforms render correctly.
* Optional fields do not crash rendering.

## Pagination

* Correct item count per page.
* Correct number of pages.
* Previous and next controls.
* First and last page behavior.
* Out-of-range page fallback.
* Filtering resets the page.
* Search updates the total.

## Filters

* Genre filtering
* Platform filtering
* Status filtering
* Multiple filters together
* Clear-filters behavior
* No-results state
* Search and filter combination

## UI

* Keyboard navigation
* Mobile navigation
* Focus visibility
* Reduced-motion mode
* Broken-image fallback
* Contact mailto generation
* 404 navigation
* Direct game URL loading

## Browser Smoke Testing

Test current versions of:

* Chrome or Chromium
* Firefox
* Edge
* Mobile Chromium emulation

Document Safari considerations even when Safari cannot be tested locally.

---

# 26. Recommended Creative Components

Include several distinctive components so the site has a recognizable identity.

## 26.1 World Signal Meter

A decorative section displaying catalog information such as:

* Published worlds
* Games in development
* Genres explored
* Supported platforms

Values must be calculated from JSON rather than manually maintained.

## 26.2 Genre Constellation

Render genres as an interactive constellation, orbit, or signal map.

Selecting a genre takes the visitor to the filtered catalog.

Provide a simple accessible list fallback.

## 26.3 Transmission Log

A small JSON-driven section for publishing news or game announcements.

Optional additional file:

```text
/data/news.json
```

Do not let this expansion delay the core catalog.

## 26.4 Random World Button

Add a tasteful button:

```text
SURPRISE ME
```

It selects a random currently visible game and opens its detail view.

Ensure it remains accessible and predictable enough not to confuse users.

## 26.5 Game DNA Strip

Each card may show a short visual strip representing its attributes:

* Strategy
* Speed
* Exploration
* Cooperation
* Difficulty

These values may be optional JSON properties.

Do not imply scientifically precise scoring.

---

# 27. About FunISP Content

Write concise original copy for an About or Publishing section.

Suggested direction:

> FunISP publishes imaginative games built around memorable mechanics, unusual worlds, and reasons to keep playing beyond the first spark. We support projects with a distinct identity, whether they arrive as focused arcade experiences or enormous evolving worlds.

Do not make unsupported claims about team size, awards, funding, years of operation, or released titles.

Describe FunISP as an emerging publisher until real company details replace the development copy.

---

# 28. Footer Requirements

Include:

* FunISP logo
* Short publisher description
* Home
* Games
* Contact
* Privacy
* Email link
* Copyright year generated dynamically
* GitHub or social links only when real URLs are supplied

Possible footer detail:

```text
Signal active. New worlds incoming.
```

Do not overload the footer with fake social icons.

---

# 29. Documentation Deliverables

Create:

## `README.md`

Include:

* Project overview
* Technology
* Local preview instructions
* Repository structure
* Catalog editing
* Image replacement
* Testing
* GitHub Pages deployment
* Custom-domain notes

## `docs/catalog-schema.md`

Explain every field.

## `docs/adding-a-game.md`

Provide the exact game-addition workflow.

## `docs/design-system.md`

Document:

* Colors
* Typography
* Spacing
* Components
* Motion
* Artwork guidelines

## `docs/deployment.md`

Document GitHub Pages and `funisp.com`.

## `docs/accessibility.md`

Document accessibility decisions and manual checks.

---

# 30. Implementation Phases

## Phase 1: Foundation

* Create directory structure.
* Create semantic page shells.
* Create design tokens.
* Create navigation and footer.
* Create responsive layout foundation.
* Add logo and favicon.

## Phase 2: Catalog Data

* Define JSON schema.
* Create at least 20 dummy games.
* Implement JSON loader.
* Implement validation.
* Implement error handling.

## Phase 3: Catalog Interface

* Render game cards.
* Add search.
* Add filters.
* Add sorting.
* Add pagination.
* Add URL state.
* Add empty states.

## Phase 4: Game Detail Experience

* Build reusable game-detail page.
* Add media gallery.
* Add metadata and feature sections.
* Add related games.
* Handle missing data safely.

## Phase 5: Home Experience

* Build hero.
* Build featured game stage.
* Build JSON-derived statistics.
* Build selected catalog preview.
* Build publishing identity sections.

## Phase 6: Contact and Supporting Pages

* Build transmission-themed contact page.
* Add safe mailto composer.
* Build privacy page.
* Build 404 page.

## Phase 7: Artwork

* Generate original SVG art for every dummy game.
* Create FunISP brand assets.
* Create artwork prompt manifest.
* Optimize all assets.

## Phase 8: Motion and Polish

* Add particle system.
* Add section transitions.
* Add card effects.
* Add reduced-motion support.
* Add motion preference toggle.

## Phase 9: Testing and Accessibility

* Validate keyboard behavior.
* Validate contrast.
* Test pagination and filters.
* Test responsive breakpoints.
* Test failure states.
* Run Lighthouse checks.

## Phase 10: Deployment

* Add CNAME.
* Add metadata.
* Add sitemap and robots file.
* Document GitHub Pages setup.
* Verify all relative paths.
* Produce final launch checklist.

Each phase must leave the project in a runnable state.

---

# 31. Definition of Done

The project is complete only when:

* The static website runs locally.
* It is suitable for GitHub Pages.
* `funisp.com` is represented in deployment files.
* The game catalog is loaded from JSON.
* At least 20 distinct dummy games exist.
* Pagination works.
* Search works.
* Filtering works.
* Sorting works.
* Game detail views work.
* Every dummy game has original local artwork.
* All artwork paths are under `/images`.
* The contact page uses `support@funisp.com`.
* There are no fake backend submissions.
* The design feels premium, futuristic, dark, neon, and game-oriented.
* Mobile layouts work.
* Keyboard navigation works.
* Reduced-motion behavior works.
* Error states are present.
* Documentation is complete.
* No essential feature remains a placeholder.
* Dummy content is clearly distinguishable from confirmed commercial releases.
* The repository can be pushed to GitHub Pages without architectural changes.

---

# 32. Final AI Execution Instruction

Act as a combined:

* Senior frontend architect
* UI/UX designer
* Game publishing brand designer
* Accessibility specialist
* Motion designer
* Static-site performance engineer
* QA engineer

Do not merely describe the website.

Build the complete website, assets, JSON catalog, documentation, validation, and tests.

Make reasonable design decisions without repeatedly asking for approval.

Where an external image-generation model is unavailable, generate polished original SVG artwork directly and create a prompt manifest for future raster artwork replacement.

The result must feel intentionally designed for FunISP, not assembled from a generic template.

Before declaring completion:

1. Run the local site.
2. Inspect every page.
3. verify all console errors are resolved.
4. Verify all JSON image paths.
5. Test pagination and filters.
6. Test mobile layouts.
7. Test keyboard navigation.
8. Confirm reduced-motion behavior.
9. Confirm every dummy game has unique artwork.
10. Provide a final implementation report listing completed functionality, tests, known limitations, and deployment steps.
