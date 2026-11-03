---
name: lms-design-system
description: Use when building, editing, or reviewing any screen or component in
  the LMS (Athenaeum) frontend, so every page applies the same neomorphic,
  minimalist design system.
---
# Athenaeum LMS Design System

This is the canonical design system for the LMS (library management system) frontend — a MERN/Next.js + Tailwind app. Apply it to **every** screen you touch: dashboards, catalog/browse, issue/return flows, reservations, fines, member and book management, auth pages, reports. It supersedes any earlier violet/flat-neomorphism prompt from this project — this warm, gold-accented version is the one to build from now on.

Live, interactive reference: the Claude Design canvas at https://claude.ai/artifact/B7uK7VFsy2thg5pJsFZKAR — four artboards: **Foundations** (tokens), **Components** (buttons, inputs, badges, stat cards, nav, icon library, book card), **Main** (dashboard page), **Catalog** (browse page). Open it before building a new screen type that isn't already shown there. Treat its CSS/markup as the ground truth; the summary below is for quick reference while coding.

## Non-negotiables

- **No neon or fully-saturated color, anywhere.** The palette is warm ink/paper neutrals with gold (#C9A227) as the one accent, plus muted forest/amber/rose/sky for status meaning only. If a color looks like it belongs on a gaming UI, it's wrong here.
- **Neomorphism for UI chrome, glassmorphism only over photographic imagery.** Buttons, inputs, nav, cards, chips that sit on the plain app background use soft-UI (raised/inset/flat shadow pairs on one surface tone). The frosted dark glass chip style (`backdrop-filter: blur`) is reserved for elements overlaid on book covers or other photos — never mix the two languages on the same surface.
- **Minimalism = remove a border before you add one.** Separation between regions comes from shadow or whitespace, not hairlines, wherever that's legible. A table's row dividers are the one place a hairline survives.
- **"Active/selected" reads as pressed in**, not filled with color. Use `box-shadow: var(--neo-inset)` for the current nav item, the active filter chip, a toggled-on control — it's the natural neomorphic metaphor for "this is selected," not decoration.
- **On any card with a resting + hover state, the resting state shows the single most actionable fact** (e.g. availability status), never a fact the user probably already knows from context (e.g. genre, when they got here by browsing that genre). Secondary/categorical info reveals on hover or on demand, not by default.
- **Icons are custom, hand-drawn, one path per icon, placed via `<symbol>`/`<use>`.** Never pull in an icon font or a generic icon library (Feather, Lucide, etc. look-alikes) — draw new icons in this same 24×24, 1.75px stroke, rounded-join style if one isn't listed below, and add it to this file when you do.

## Design tokens

Drop this into the project's global stylesheet (e.g. `app/globals.css`) once, as real CSS custom properties — don't re-derive these values per component:

```css
:root{
  --ink-900:#1C1912;--ink-700:#413A2E;--ink-500:#6B6354;--ink-300:#B4AC9C;--ink-100:#E2DCCB;
  --paper-0:#FFFFFF;--paper-50:#FBF9F4;--paper-100:#F4F1E8;--paper-200:#EAE4D4;
  --gold-500:#C9A227;--gold-600:#A9841C;--gold-100:#F3E6B8;
  --forest-500:#3F6B52;--forest-600:#2F5440;--forest-100:#D9E8DD;
  --rose-500:#B5485A;--rose-100:#F3DADE;
  --amber-500:#D98E2B;--amber-100:#F6E3C4;
  --sky-500:#3E6E8E;--sky-100:#DCE9EF;
  --radius-sm:10px;--radius-md:16px;--radius-lg:24px;--radius-full:999px;

  /* Soft-UI surface — ONE tone; depth comes only from this shadow pair */
  --neo-bg:#ECE6D6;
  --neo-dark:rgba(166,153,120,.5);
  --neo-light:rgba(255,253,247,.95);
  --neo-raised:6px 6px 14px var(--neo-dark),-6px -6px 14px var(--neo-light);
  --neo-raised-sm:4px 4px 9px var(--neo-dark),-4px -4px 9px var(--neo-light);
  --neo-inset:inset 4px 4px 9px var(--neo-dark),inset -4px -4px 9px var(--neo-light);
  --neo-flat:2px 2px 6px var(--neo-dark),-2px -2px 6px var(--neo-light);

  --font-serif:'Fraunces Variable',Georgia,serif;
  --font-sans:'Plus Jakarta Sans Variable',system-ui,sans-serif;
  --font-mono:'JetBrains Mono',Menlo,monospace;
}
```

### Tailwind extension

```js
// tailwind.config.js — theme.extend
colors: {
  ink: { 900:'#1C1912', 700:'#413A2E', 500:'#6B6354', 300:'#B4AC9C', 100:'#E2DCCB' },
  paper: { 0:'#FFFFFF', 50:'#FBF9F4', 100:'#F4F1E8', 200:'#EAE4D4' },
  gold: { 500:'#C9A227', 600:'#A9841C', 100:'#F3E6B8' },
  forest:{ 500:'#3F6B52', 600:'#2F5440', 100:'#D9E8DD' },
  rose:  { 500:'#B5485A', 100:'#F3DADE' },
  amber: { 500:'#D98E2B', 100:'#F6E3C4' },
  sky:   { 500:'#3E6E8E', 100:'#DCE9EF' },
  neo: '#ECE6D6',
},
boxShadow: {
  'neo': 'var(--neo-raised)',
  'neo-sm': 'var(--neo-raised-sm)',
  'neo-inset': 'var(--neo-inset)',
  'neo-flat': 'var(--neo-flat)',
},
borderRadius: { 'neo-sm':'10px', 'neo-md':'16px', 'neo-lg':'24px' },
fontFamily: {
  serif: ['var(--font-serif)'],
  sans: ['var(--font-sans)'],
  mono: ['var(--font-mono)'],
},
```

## Typography

- Headings / titles / display numbers → `font-serif` (Fraunces), weight 600–700. Book titles, page `<h1>`s, stat values.
- Labels, body, nav, buttons and table cells → `font-sans` (Plus Jakarta Sans).
- ISBNs, call numbers and aligned data → `font-mono` (JetBrains Mono).
- Self-host fonts through Fontsource imports in the root layout; never add a Google Fonts URL. Licenses ship in `frontend/public/fonts/licenses/`.
- Scale: Display 36 / H1 28 / H2 19 / Body 15 / Caption 12–13. Don't invent in-between sizes.
- Sentence case everywhere. No tracked-out ALL-CAPS labels.

## Components — pattern per element

**Buttons** — `.btn` base (raised-sm, presses to inset on `:active`). `.btn-primary` = solid gold with its own warm shadow (the one place a flat accent color is allowed, deliberately, against all the neutral soft-UI around it). `.btn-secondary` = neutral raised. `.btn-ghost` = transparent until hover (goes flat), inset on press. `.btn-danger` = solid rose.

**Inputs** — always inset (`var(--neo-inset)`), never a border; focus adds a 2px gold ring alongside the inset shadow. Real `<input>`/`<label>` pairs, not styled divs.

**Status badges** — flat tinted pill (`background: var(--forest-100); color: var(--forest-600)` etc.) for success/warning/danger/info/accent. This is the one place flat color fill is correct — it's carrying semantic meaning, not decorating a surface.

**Filter / toggle chips** — flat at rest, inset + gold text when active (pressed-in = selected).

**Stat card** — raised panel; its icon sits in a small flat "icon chip" (neutral background, colored *stroke* only — never a tinted background behind the icon).

**Nav link** — transparent at rest, flat on hover, inset + gold text + bold when active.

**Table** — the whole table is one raised panel (no outer border, no header background tint); rows separated by a single hairline only.

### Book card (the one recurring, signature component)

260×400 roughly 2:3. Cover image fills ~85% of the height with rounded corners matching the card (all four corners — it reads as a photo set into the card, not bled to the edges), title sits in a plain paper zone below it at rest.

- **Rating**, top-left, always present: resting state shows a compact `★ 4.3/5` text chip; on hover it crossfades to a true 5-star track — a row of white stars with a yellow row clipped to `rating/5 × 100%` width layered exactly on top, star-by-star (not two separately-clipped rows, which drifts out of alignment at non-integer ratings).
- **Top-right, resting**: a status chip (Available / Issued / Reserved, dot-coded success/accent/info) — not genre. Genre is secondary context, not the first-glance fact.
- **On hover**: cover grows to cover the whole card (height transition, ~450ms ease); the status chip fades out and a wishlist heart button fades in at that same top-right spot; up to 2 genre tags (+ "+N more" if there are more) slide in under the rating; the title reappears full (no truncation, wraps if needed) on a gradient glass bar fused to the bottom of the image.
- All chips on the image use the glass treatment (`backdrop-filter: blur(12–14px) saturate(140%)`, dark translucent fill) — this is the one place that language is correct.
- Wishlist is a real toggle with state (filled rose circle when active), not decorative.

## Icon system

Every page that uses more than one or two icons defines its own small sprite once, near the top of the file, and references icons with `<use>` — never repeat a `<path>` string for the same icon twice in one file:

```html
<svg width="0" height="0" style="position:absolute;overflow:hidden" aria-hidden="true">
<defs>
<symbol id="ic-NAME" viewBox="0 0 24 24">...</symbol>
</defs>
</svg>
<!-- usage -->
<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><use href="#ic-NAME"/></svg>
```

In a React codebase, put these as one `<IconSprite/>` component rendered once near the app root, and a small `<Icon name="book" className="..."/>` wrapper that renders `<svg class="icon ${className}"><use href={\`#ic-${name}\`}/></svg>`. Color via `stroke: currentColor` / `color` on the wrapper, never a hardcoded `stroke=` per instance. Size via CSS (`.icon{width:18px;height:18px}` default, override per context), not per-instance `width`/`height` attributes.

The full current set (add to this list, don't fork a second style):

| name | use | path |
|---|---|---|
| book | borrow, book, logo mark | `M4 19.5V5a2 2 0 0 1 2-2h12v15H6a2 2 0 0 0 0 4h14` |
| bookmark | reserve, reservations | `M5 3h14v18l-7-4-7 4V3z` |
| clock | overdue, fines | `circle cx12 cy12 r9` + `M12 7v5l3 3` |
| coin | total fines | `circle cx12 cy12 r9` + `M9 12h6M12 9v6` |
| calendar | due date | `rect x3 y5 w18 h16 rx2` + `M16 3v4M8 3v4M3 10h18` |
| bell | notifications | `M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9` + `M13.7 21a2 2 0 0 1-3.4 0` |
| heart | wishlist | `M12 21s-7.5-4.6-10-9.2C.5 8.5 2.3 5 6 5c2.1 0 3.6 1.1 4.5 2.4C11.4 6.1 12.9 5 15 5c3.7 0 5.5 3.5 4 6.8C19.5 16.4 12 21 12 21z` |
| star | rating | `M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z` |
| search | search / catalog nav | `circle cx11 cy11 r7` + `M21 21l-4.3-4.3` |
| user | member | `circle cx12 cy8 r4` + `M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8` |
| chart | reports/analytics | `M4 20V10M12 20V4M20 20v-7` |
| plus | add book/member | `M12 5v14M5 12h14` |
| barcode | scan ISBN | `M4 4v16M8 4v16M11 4v16M14 4v16M18 4v16M21 4v16` |
| logout | log out | `M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4` + `M16 17l5-5-5-5` + `M21 12H9` |
| grid | dashboard nav | four rounded rects, dashboard-tile layout |

## Checklist when building or editing any LMS screen

1. Does it use `var(--neo-bg)` as its background, not white or a random gray?
2. Every button/input/card/nav/chip using the shared classes/tokens above — no one-off colors or shadows invented per page.
3. No neon, no hard borders where a shadow would do, no icon font.
4. If the screen shows books: uses the book card component as specified, status-first on the resting state.
5. New icon needed? Draw it in the same 24×24/1.75px-stroke style and add it to the table above via a sprite + `<use>` — don't inline a fresh `<path>` repeatedly or reach for an icon library.
6. Status/semantic color only where it's carrying meaning (badges, dots) — never as page decoration.
7. Headings in serif, everything else in sans, sizes from the scale above.
