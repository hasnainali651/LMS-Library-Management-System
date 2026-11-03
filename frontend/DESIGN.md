---
name: Athenaeum LMS
description: A warm paper-and-brass library interface — soft-UI depth, one gold accent, status colour reserved for state.
colors:
  archive-ink: "#1C1912"
  deep-umber: "#413A2E"
  weathered-taupe: "#6B6354"
  dust: "#B4AC9C"
  parchment-line: "#E2DCCB"
  bright-paper: "#FFFFFF"
  aged-paper: "#FBF9F4"
  laid-paper: "#F4F1E8"
  deckle-edge: "#EAE4D4"
  antique-surface: "#ECE6D6"
  brass-leaf: "#C9A227"
  burnished-brass: "#A9841C"
  patina-brass: "#8C6E14"
  gilt-tint: "#F3E6B8"
  pressed-forest: "#3F6B52"
  deep-forest: "#2F5440"
  forest-tint: "#D9E8DD"
  library-rose: "#B5485A"
  rose-tint: "#F3DADE"
  reading-lamp-amber: "#D98E2B"
  burnt-amber: "#8A5A14"
  amber-tint: "#F6E3C4"
  daylight-sky: "#3E6E8E"
  sky-tint: "#DCE9EF"
typography:
  display:
    fontFamily: "Fraunces Variable, Georgia, serif"
    fontSize: "36px"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "normal"
  headline:
    fontFamily: "Fraunces Variable, Georgia, serif"
    fontSize: "28px"
    fontWeight: 700
    lineHeight: 1.2
  title:
    fontFamily: "Fraunces Variable, Georgia, serif"
    fontSize: "19px"
    fontWeight: 600
    lineHeight: 1.3
  body:
    fontFamily: "Plus Jakarta Sans Variable, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Plus Jakarta Sans Variable, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: 1.4
rounded:
  sm: "10px"
  md: "16px"
  lg: "24px"
  full: "999px"
components:
  button-primary:
    backgroundColor: "{colors.brass-leaf}"
    textColor: "{colors.archive-ink}"
    rounded: "{rounded.sm}"
    padding: "11px 20px"
  button-secondary:
    backgroundColor: "{colors.antique-surface}"
    textColor: "{colors.archive-ink}"
    rounded: "{rounded.sm}"
    padding: "11px 20px"
  button-ghost:
    textColor: "{colors.deep-umber}"
    rounded: "{rounded.sm}"
    padding: "11px 20px"
  button-danger:
    backgroundColor: "{colors.library-rose}"
    textColor: "{colors.bright-paper}"
    rounded: "{rounded.sm}"
    padding: "11px 20px"
  input-field:
    backgroundColor: "{colors.antique-surface}"
    textColor: "{colors.archive-ink}"
    rounded: "{rounded.sm}"
    padding: "11px 15px"
  nav-link:
    textColor: "{colors.weathered-taupe}"
    rounded: "{rounded.sm}"
    padding: "10px 14px"
  nav-link-active:
    textColor: "{colors.burnished-brass}"
    rounded: "{rounded.sm}"
    padding: "10px 14px"
  status-badge:
    backgroundColor: "{colors.forest-tint}"
    textColor: "{colors.deep-forest}"
    rounded: "{rounded.full}"
    padding: "5px 13px"
  filter-chip:
    backgroundColor: "{colors.antique-surface}"
    textColor: "{colors.deep-umber}"
    rounded: "{rounded.full}"
    padding: "7px 15px"
  filter-chip-active:
    backgroundColor: "{colors.antique-surface}"
    textColor: "{colors.burnished-brass}"
    rounded: "{rounded.full}"
    padding: "7px 15px"
  stat-card:
    backgroundColor: "{colors.antique-surface}"
    rounded: "{rounded.lg}"
    padding: "24px"
  book-card:
    backgroundColor: "{colors.antique-surface}"
    rounded: "{rounded.lg}"
    width: "260px"
    height: "400px"
---

# Design System: Athenaeum LMS

## 1. Overview

**Creative North Star: "The Gilded Athenaeum"**

This is a community library's own furniture, not software that happens to
mention books. Every surface is one warm tone — a laid-paper putty (`#ECE6D6`) —
and form is expressed by relief rather than by line: panels sit proud of the page
on a paired highlight/shadow, wells sink into it, and the only hue that ever
raises its voice is brass. The palette is read from a real reading room — archive
ink, aged paper, brass fittings — so a patron scanning a shelf of covers never
crosses from one visual language into another.

It is deliberately **low-contrast in form and high-contrast in text**. Nothing
that carries information is soft: body copy sits at archive ink on paper at
7.5:1, headings at 15.5:1. What stays quiet is the _architecture_ — no hairlines
between regions, no tinted header bars, no filled panels. A region separates from
its neighbour because a shadow says it is nearer, or because whitespace says it
is unrelated. The single exception is a table's row divider, because density wins
there.

The system explicitly rejects **sterile enterprise software** — the cold-gray,
hairline-ruled, unspaced admin-table aesthetic with no typographic warmth or
material character. It equally rejects the neon/gaming-UI family, and any
resurrection of 2014 skeuomorphism: relief here is plain, warm and flat, never
beveled, metallic or drop-shadowed into fake leather. Depth is a _shadow pair on
a single tone_, full stop.

Spacing is not a token scale; it is set per recipe and recurs on a 2px rhythm
(6 / 8 / 10 / 12 / 14 / 15 / 18 / 20), with panels and page-level gutters landing
on 24px.

**Key Characteristics:**

- One surface tone (`#ECE6D6`) for every panel; depth from a paired shadow, not from fill.
- One accent: brass `#C9A227`, on roughly ≤10% of any screen.
- Neomorphism for app chrome; glassmorphism _only_ over photographic imagery.
- "Selected" reads as pressed in (`inset` shadow), never as a colour fill.
- Serif for headings and display numbers, sans for everything else; sentence case only.
- Hand-drawn 24×24 sprite icons at 1.75px stroke — no icon libraries, no icon fonts.

## 2. Colors: The Paper-and-Brass Palette

A narrow warm-neutral foundation with exactly two expressions of colour: brass
for emphasis, and four muted status families that exist only to carry meaning.

### Primary

- **Brass Leaf** (`#C9A227`, `gold-500`): the single accent. Primary button fills, the focus ring, active nav text, active filter chips, star ratings, and the one-line highlight border. It is a flat fill in exactly two places — the primary button and status pills — and everywhere else it is a stroke or a text colour.
- **Burnished Brass** (`#A9841C`, `gold-600`) and **Patina Brass** (`#8C6E14`, `gold-700`): the pressed and hover steps of the accent, and the default link colour on paper.
- **Gilt Tint** (`#F3E6B8`, `gold-100`): the accent wash for the "Faculty/Plus" badge and any accent-tinted pill.

### Tertiary (status families — state only, never decoration)

Four muted families, each used as a tint background with its own dark text. These
appear on badges, status dots and error surfaces, and nowhere else.

- **Pressed Forest** (`#3F6B52` / `#2F5440` on `#D9E8DD`): available, success, returned.
- **Reading-Lamp Amber** (`#D98E2B` / `#8A5A14` on `#F6E3C4`): reserved, on hold, due soon, damaged.
- **Library Rose** (`#B5485A` on `#F3DADE`): overdue, lost, destructive actions, form errors.
- **Daylight Sky** (`#3E6E8E` on `#DCE9EF`): issued, in circulation, informational.

### Neutral

- **Antique Surface** (`#ECE6D6`, `--neo-bg`): the one and only soft-UI surface. Every card, panel, well, button, input and the page background itself resolve to this value. Separation is produced by the shadow pair, never by a second tone.
- **Archive Ink** (`#1C1912`): primary text, display numbers, and the text colour that sits _on_ brass (7.5:1 — white on brass would be 2.4:1 and is forbidden).
- **Deep Umber** (`#413A2E`) / **Weathered Taupe** (`#6B6354`): secondary body text and labels respectively. Taupe is also the placeholder colour and the floor for muted text.
- **Dust** (`#B4AC9C`) / **Parchment Line** (`#E2DCCB`): the neutral status dot, disabled affordances, and the faintest inner rules.
- **Bright Paper** (`#FFFFFF`) → **Aged Paper** (`#FBF9F4`) → **Laid Paper** (`#F4F1E8`) → **Deckle Edge** (`#EAE4D4`): the paper ramp. Used for sliding switch knobs, table-row hover, and badge neutrals — surfaces that must read as _lighter than the page_ without becoming a second theme.
- Borders: resting borders are `transparent`. Separation comes from shadow. A warm hover cue (`rgba(166,153,120,0.34)`) and a 1px brass highlight border are the only two that survive.

### Named Rules

**The One Voice Rule.** Brass covers ≤10% of any given screen. Its rarity is the
reason it reads as emphasis. If two brass elements compete in one viewport, one
of them is wrong.

**The Pressed-Not-Painted Rule.** Selected, active and toggled-on are expressed
with `box-shadow: inset 4px 4px 9px …` and brass text — never with a background
fill. A filled neutral pill is the tell that this rule was broken.

**The One-Tone Rule.** There is no second surface colour. If a panel needs to
separate from the page, it gets a shadow (`--neo-raised`), not a lighter gray.

## 3. Typography

**Display Font:** Fraunces Variable (with Georgia, serif)
**Body Font:** Plus Jakarta Sans Variable (with system-ui, -apple-system, Segoe UI, Roboto, sans-serif)
**Label Font:** Plus Jakarta Sans — the same family as body, differentiated by weight.
**Data Font:** JetBrains Mono, weight 500 (with Menlo, monospace), for ISBNs, call numbers and aligned data.

Fonts are self-hosted through Fontsource imports in `src/app/layout.tsx` and
served as same-origin Next.js assets with `font-display: swap`. Family stacks
live in `src/styles/neo-tokens.css`; Tailwind's serif, sans, mono and legacy
display utilities use those tokens. OFL licenses ship in `public/fonts/licenses/`.
The middleware CSP restricts styles and fonts to this origin (with inline styles
allowed); Google Fonts stylesheet and font hosts are not allowed.

**Character:** A quiet institutional pairing on a hard contrast axis: a warm
literary serif carries every heading and every number a user reads as a fact,
while a geometric sans handles the operational layer — nav, labels, table
cells, buttons. One serif is enough; one sans is enough. There is no display face
in UI labels or data.

### Hierarchy

- **Display** (700, 36px, 1.15): the largest page numbers and stat values (stat cards render at 30px/700). Serif, tabular figures via `font-variant-numeric`.
- **Headline** (700, 28px, 1.2): page `<h1>`s — "Catalog", "Dashboard", "Members".
- **Title** (600, 19px, 1.3): section `<h2>`s, modal titles, book titles on the card's paper strip.
- **Body** (400, 15px, 1.6): default document text; cap measure at 65–75ch in prose columns.
- **Label** (500, 13px, 1.4): field labels, nav items, table headers, captions. Table headers and small metadata drop to 12px/600.

### Named Rules

**The Serif-For-Facts Rule.** Serif is for headings, titles and display numbers —
things a user reads _as_ content. It is never used for a button, a nav item, a
table cell, or a label.

**The Sentence Case Rule.** Sentence case everywhere. Tracked-out ALL-CAPS labels
are prohibited; the only uppercase in the system is a book cover's own artwork.

## 4. Elevation

This is a **soft-UI (neomorphic) system, not a shadow system with an accent**. It
uses no drop shadows for structure. A single surface tone is extruded in both
directions by a _paired_ shadow — a warm dark on one side, a warm light on the
other — and direction encodes state: raised elements come forward, inset elements
go back. Depth is therefore always a response to hierarchy or state, never
decoration. Two flat overlays (`--shadow-md`/`--shadow-lg`) exist for elements
that genuinely float above the page — modals, dropdowns, the toast panel — plus a
separate, non-neomorphic frosted treatment reserved strictly for chips laid over
book-cover photography.

The whole vocabulary is four pairs at three scales plus one inset pass, driven by
two constants: `--neo-dark: rgba(166,153,120,0.5)` and
`--neo-light: rgba(255,253,247,0.95)`.

### Shadow Vocabulary

- **Raised** (`6px 6px 14px var(--neo-dark), -6px -6px 14px var(--neo-light)`): the resting state of any panel — cards, tables, stat cards, book cards.
- **Raised small** (`4px 4px 9px …, -4px -4px 9px …`): buttons, badges, toggles, sliding-switch knobs.
- **Raised large** (`9px 9px 20px …, -8px -8px 18px …`): a card that lifts on hover.
- **Inset** (`inset 4px 4px 9px …, inset -4px -4px 9px …`): the selected state — active nav, active filter chip, a pressed button, every text input.
- **Inset small** (`inset 3px 3px 6px …, inset -2px -2px 6px …`): inline wells, inset badges, the toggle track.
- **Flat** (`2px 2px 6px …, -2px -2px 6px …`): the lightest step — ghost-button hover, nav hover, the icon chip.
- **Overlay** (`--shadow-sm/md/lg`, ink-tinted, non-neomorphic): modals, dropdown menus, popovers, the toast panel.

### Named Rules

**The Two-Lights Rule.** Every soft-UI shadow is a _pair_ — one warm dark offset
and one warm light offset, at equal distance. A single-sided shadow reads as a
generic drop shadow and belongs to the overlay vocabulary only.

**The Glass-Only-Over-Photographs Rule.** `backdrop-filter: blur()` is legal in
exactly one situation: a chip, badge, wishlist control or title bar floating over
a book cover or another photograph. Frosted glass over the plain putty background
is prohibited — that is the old system, and it is gone.

## 5. Components

### Buttons

- **Shape:** gently curved (10px, `--radius-sm`); every variant carries the same base.
- **Base:** inline-flex, 8px gap, 14px/600 Plus Jakarta Sans, `min-height: 44px` on coarse pointers and ≤767px viewports.
- **Primary:** flat brass `#C9A227` with **archive-ink** text (`#1C1912`, 7.5:1) and a brass-tinted shadow pair; `11px 20px`. It is the one deliberate flat fill in a sea of neutral relief. Hover brightens via `filter: brightness(1.05)`; active presses to a single-sided inset; disabled drops to 45% opacity with no shadow.
- **Secondary:** the same neutral relief as the base — `--neo-bg` with `--neo-raised-sm`, deepening to `--neo-raised` on hover, pressing to `--neo-inset` on active.
- **Ghost:** transparent with no shadow at rest; on hover it gains the surface tone plus `--neo-flat`; on active it presses to `--neo-inset`. Copy is deep umber, promoted to archive ink on hover.
- **Danger:** flat library rose `#B5485A` with white text and a rose-tinted shadow pair, pressed to an inset. Reserved for destructive confirmation only.

### Chips

- **Filter/toggle chips:** full-round, 13px/600 Plus Jakarta Sans, 7px 15px, `--neo-flat` at rest on the surface tone. **Active presses in** — `--neo-inset` plus brass text (`#A9841C`) — which is the system's whole selection metaphor in one control.
- **Glass chips (photographic surfaces only):** full-round, 10.5px/500, near-black translucent fill (`rgba(20,18,14,0.36)`) with `blur(12px) saturate(140%)` and a 1px white-alpha border. Used for the book card's status chip, rating chip and genre tags.

### Cards / Containers

- **Corner Style:** 16px (`--radius-md`) for standard panels and wells; 24px (`--radius-lg`) for stat cards and book cards.
- **Background:** always `#ECE6D6`. There is no card colour.
- **Shadow Strategy:** `--neo-raised` at rest; `--neo-raised-lg` on hover for interactive cards; `--neo-raised-sm` on press. See Elevation.
- **Border:** none. `--neo-card-highlight` adds a 1px brass border for the one "featured" card per view.
- **Internal Padding:** 24px for panels and stat cards; 14px 18px for table cells; 11px 15px for inputs.
- **Wells:** a container that must read as recessed uses `--neo-inset` at 10px or 16px radius (`.neo-inset-well` / `-sm`), never a darker background.

### Inputs / Fields

- **Style:** always inset (`--neo-inset`), never a border; 10px radius; `11px 15px`; 14px Plus Jakarta Sans at archive ink; label above at 13px/500 taupe, 6px gap.
- **Focus:** the inset survives and a 2px brass ring is layered alongside it — `box-shadow: var(--neo-inset), 0 0 0 2px var(--gold-500)`. Focus never removes the relief.
- **Error:** `[aria-invalid="true"]` or `.is-error` swaps the ring for a 2px rose ring and nothing else — no red border, no red fill.
- **Disabled:** 45% opacity with the shadow removed, so it flattens into the page rather than merely dimming.
- **Placeholder:** weathered taupe `#6B6354` (4.5:1). This is a documented deviation from the source spec's `--ink-300`, which only reaches 1.8:1.

### Navigation

- **Style:** 14px/500 Plus Jakarta Sans at taupe, 10px 14px, 10px radius; a 18px sprite icon at currentColor with 12px gap.
- **Default / Hover / Active:** transparent at rest → `--neo-flat` plus archive-ink on hover → `--neo-inset` plus burnished brass at 700 on active. The active item is pressed into the page, which is the neomorphic spelling of "you are here".
- **Mobile:** the same recipe inside the drawer; tap targets meet the 44px floor.

### Status badges & dots

- **Style:** full-round pills, 12px/600, 5px 13px, flat tint background with the family's dark text (forest/amber/rose/sky/brass tints). An optional 6px `bg-current` dot precedes the label.
- **State:** an `inset` variant swaps the flat tint for `--neo-inset-sm` when the badge sits inside a well. Status colour appears here and on dots only — never on a page background, a heading, or an icon chip's background.

### Book card — the signature component

The one recurring, custom component: 260×400 (≈2:3, fluid down to its grid cell's
width) at `--radius-lg` on the surface tone with `--neo-raised`.

- **Resting:** the cover photo occupies 84.5% of the height with all four corners rounded — it reads as a photograph _set into_ the card, not bled to its edges. The remaining 15.5% is a plain paper strip carrying the title in 16px/600 serif, single-line ellipsised.
- **Rating, top-left, always present:** resting state is a compact brass `★ 4.3/5` text chip; on hover it crossfades to a true 5-star track — a white star row with a brass row clipped to `rating/5 × 100%` layered exactly on top, star by star.
- **Top-right, resting:** a **status** chip (available / issued / reserved, dot-coded forest/brass/sky). Never genre — genre is secondary context, not the first-glance fact.
- **On hover:** the cover grows to the full card height over 450ms `cubic-bezier(0.22,0.8,0.3,1)`; the status chip fades out and a wishlist heart fades in at the same spot; up to 2 genre tags plus "+N more" slide in beneath the rating; the title returns untruncated on a gradient glass bar fused to the image's bottom edge.
- **Wishlist:** a real stateful toggle — a filled rose circle when active — never decorative.
- All chips over the cover use the glass treatment; this is the one place it is correct.

## 6. Do's and Don'ts

### Do:

- **Do** use `#ECE6D6` as the background of every panel, input, button and the page itself — and create separation with `box-shadow: var(--neo-raised)`, not with a lighter gray.
- **Do** express selected / active / toggled-on as `box-shadow: var(--neo-inset)` plus brass text. Pressed in, not painted on.
- **Do** keep brass `#C9A227` to roughly ≤10% of any screen — primary buttons, focus rings, active nav, one status family. Rare is the point.
- **Do** put **archive ink** (`#1C1912`) on brass, not white. White on brass is 2.4:1 and fails; ink on brass is 7.5:1.
- **Do** keep body text at 15px/400 in archive ink or deep umber so it clears 4.5:1 against the putty surface; the taupe step (`#6B6354`) is the floor, including for placeholders.
- **Do** use serif for headings, titles and display numbers, sans for labels, nav, buttons and table cells — and put numbers in tabular figures.
- **Do** write in sentence case, at every level, including buttons and table headers.
- **Do** show the single most actionable fact in a resting state (availability status on a book) and reveal secondary/categorical facts (genre, tags) on hover or on demand.
- **Do** keep every soft-UI shadow a **pair** — one warm dark, one warm light, equal offsets.
- **Do** draw a new icon as a 24×24 `<symbol>` at 1.75px stroke with round joins, add it to the single app-wide sprite, and place it with `<use>`.
- **Do** reserve `backdrop-filter` for chips and controls sitting over book-cover photography.

### Don't:

- **Don't** let the interface read as **sterile enterprise software** — cold slate grays, hairline rules around every region, unspaced dense admin tables, and no material or typographic warmth. That is the anti-reference this system is built against.
- **Don't** use neon, fully-saturated or glow-emitting colour anywhere. If a colour looks like it belongs in a gaming UI, it is wrong here.
- **Don't** use a second surface tone for a card, a section header, or an "elevated" state. One tone; shadows do the rest.
- **Don't** use indigo or violet gradients, the legacy `primary`/`accent` families, or the old purple/indigo brand palette — they were removed and must not return.
- **Don't** reach for `backdrop-filter` or translucent dark glass over the plain putty background; the frosted language is for photographic surfaces only, and never mixed with soft-UI on the same surface.
- **Don't** import an icon library (Lucide, Feather, Heroicons) or an icon font, and don't inline the same `<path>` twice in one file. The sprite is the only icon source.
- **Don't** add a hairline border to separate regions where a shadow or whitespace would read — the single exception is a data table's row divider.
- **Don't** use `border-left` — or any border thicker than 1px — as a coloured side stripe.
- **Don't** fill a selected nav item, filter chip or toggled control with a background colour instead of pressing it in.
- **Don't** put status colour on a page background, a heading, or the background of a stat card's icon chip. The icon chip tints its **stroke** only.
- **Don't** use a display or serif face in UI labels, buttons, nav items or data cells.
- **Don't** use ALL-CAPS tracked-out labels, and don't invent type sizes between the five defined steps (36 / 28 / 19 / 15 / 12–13).
- **Don't** push neomorphism toward 2014 skeuomorphism — no bevels, metallic gradients, inner glows or dark hard drop shadows. Relief stays plain, warm and soft.
- **Don't** add a drop shadow to a resting element. A single-sided shadow on a static surface is the tell that the overlay vocabulary leaked into the chrome.
- **Don't** run decorative or looping motion. Motion is 150–250ms, conveys state, and honours `prefers-reduced-motion`.
