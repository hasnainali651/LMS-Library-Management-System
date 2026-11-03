# Font Self-Hosting Guide — Athenaeum LMS

## 1. What the actual problem is (and isn't)

**The font files themselves are not a security problem.** Fraunces, Inter, Source Serif 4, Plus Jakarta Sans, JetBrains Mono — all of these are open-source (SIL Open Font License), free to download, modify, and host anywhere, including your own server. There is nothing unsafe about the font *design* or the *file*.

**The problem is the delivery mechanism.** When you load a font the common way —

```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter&display=swap">
```

— every visitor's browser makes a **live, direct request to Google's servers** (`fonts.googleapis.com` for the CSS, `fonts.gstatic.com` for the actual font file) every time they load your site. That request carries the visitor's **IP address, User-Agent, and the referring page URL** straight to Google — a third party your user never agreed to share data with just to read some text.

This isn't theoretical: a German court (Landgericht München I, January 2022) fined a website operator for exactly this — loading Google Fonts dynamically without consent, ruling it an unlawful transfer of personal data (the IP address) under GDPR, specifically because **self-hosting was trivially possible and the site owner didn't do it.** Several other EU regulators and courts have taken the same position since. Even outside the EU, it's simply an unnecessary third-party dependency: an extra DNS lookup, an extra TLS handshake, a point of failure if Google's CDN is slow or blocked, and a leak of your traffic patterns to a company that isn't you.

**The fix is not "use a different font." It's "serve the same font yourself."** Self-hosting means you download the `.woff2` file once, put it in your own project, and your server (not Google's) delivers it. Zero third-party requests, same font, same look.

---

## 2. Recommended fonts for this design system

Fitting the neomorphic, minimalist "reading room" direction already established, and moving off the very common Inter/Source Serif 4 default pairing to something more distinctive while staying professional:

| Role | Font | Why |
|---|---|---|
| **Display / headings** | **Fraunces** (variable) | A warm, literary serif with an optical-size axis — it gets more detailed and characterful at large display sizes and stays clean and quiet at small ones. Matches a library's "reading room" feel far better than a generic UI serif, while remaining fully professional. |
| **UI / body** | **Plus Jakarta Sans** (variable) | A modern geometric sans with slightly rounded terminals — echoes the soft, rounded-corner language of neomorphism without being playful. Extremely legible at small UI sizes (13–15px), and visually distinct from the ubiquitous Inter. |
| **Mono / data** | **JetBrains Mono** (variable) | For ISBNs, call numbers, due-date stamps, and anything tabular where characters need to align — a dedicated mono reads far better here than falling back to the body font. |

All three are open-source, all three have variable-font builds (one file covers the whole weight range instead of a separate file per weight), and all three are already wired into the design system's `tokens.css` (`--font-serif`, `--font-sans`, `--font-mono`) and the live canvas.

---

## 3. Step-by-step: self-hosting in the Next.js 14 codebase

### Step 1 — Get the files (pick ONE source per font)

**Option A — Fontsource (recommended, simplest):** Fontsource packages every open-source Google/independent font as an npm package with the `.woff2` files and CSS already bundled and license-checked. Nothing is fetched from Google at runtime or build time from their CDN — the files ship inside `node_modules`.

```bash
npm install @fontsource-variable/fraunces \
            @fontsource-variable/plus-jakarta-sans \
            @fontsource/jetbrains-mono
```

**Option B — `next/font/local` with files you download yourself:** if you want full manual control (e.g. subsetting to only the glyphs you use), download the variable `.woff2` from each font's official GitHub release, drop it in `src/fonts/`, and point `next/font/local` at it (Step 2b).

### Step 2a — Wire it up with Fontsource (fastest path)

In your root layout (`app/layout.tsx`):

```tsx
import '@fontsource-variable/fraunces';
import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource/jetbrains-mono/500.css';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans">{children}</body>
    </html>
  );
}
```

That's it — Next.js bundles these as static assets served from **your own domain** (`/​_next/static/media/...`), not Google's. Zero external requests.

### Step 2b — Or wire it up with `next/font/local` (max control, auto-optimized)

`next/font` is Next.js's own built-in solution for exactly this problem: it self-hosts the font at build time, auto-generates `@font-face`, inlines `font-display: swap`, preloads only what's used on each page, and eliminates layout shift — all with zero runtime network requests to anywhere.

```
src/
  fonts/
    Fraunces-Variable.woff2
    PlusJakartaSans-Variable.woff2
    JetBrainsMono-Medium.woff2
```

```tsx
// src/fonts/index.ts
import localFont from 'next/font/local';

export const fraunces = localFont({
  src: '../fonts/Fraunces-Variable.woff2',
  variable: '--font-serif',
  display: 'swap',
  weight: '300 900', // variable range
});

export const plusJakarta = localFont({
  src: '../fonts/PlusJakartaSans-Variable.woff2',
  variable: '--font-sans',
  display: 'swap',
  weight: '200 800',
});

export const jetbrainsMono = localFont({
  src: '../fonts/JetBrainsMono-Medium.woff2',
  variable: '--font-mono',
  display: 'swap',
  weight: '500',
});
```

```tsx
// app/layout.tsx
import { fraunces, plusJakarta, jetbrainsMono } from '@/fonts';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
```

> **A note on `next/font/google`:** if you ever use Next's `next/font/google` import instead of a raw `<link href="fonts.googleapis.com...">`, Next.js *already* downloads the font at build time and serves it from your own domain — it does **not** make a live request to Google at runtime either. It's a legitimate self-hosting method. The guide above uses Fontsource/`next/font/local` instead because it works identically for Google-origin and non-Google-origin fonts (Fraunces is on Google Fonts; some fonts you might add later may not be), and keeps one consistent pattern either way.

### Step 3 — Wire the token names into Tailwind

```js
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      fontFamily: {
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'Menlo', 'monospace'],
      },
    },
  },
};
```

This matches the `--font-serif` / `--font-sans` / `--font-mono` tokens already defined in the design system's `tokens.css`, so every component built against those tokens picks up the self-hosted fonts automatically — no component code changes needed.

### Step 4 — Keep the license file

Every self-hosted font keeps its license in the repo (Fontsource includes it automatically under `node_modules/@fontsource.../OFL.txt`; for manually-downloaded files, copy the `OFL.txt` from the font's GitHub release into `src/fonts/`). This isn't a security step, it's a compliance one — SIL OFL requires the license text travel with the font.

### Step 5 — Verify zero third-party font requests

1. Open your site, open DevTools → Network tab, filter by `font`.
2. Confirm every `.woff2` request resolves to **your own domain** (`localhost:3000`, or your production domain) — none should go to `fonts.googleapis.com` or `fonts.gstatic.com`.
3. (Optional, strongest guarantee) Add a Content-Security-Policy header that only allows fonts from your own origin, so a future accidental `<link>` to Google Fonts would be *blocked by the browser*, not just discouraged by convention:

```
Content-Security-Policy: font-src 'self';
```

In `next.config.js`:

```js
module.exports = {
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: "font-src 'self';" },
        ],
      },
    ];
  },
};
```

With this header in place, if a Google Fonts `<link>` ever got added back (by a dependency, a copy-pasted snippet, anything), the browser itself would refuse to load it — the privacy leak becomes structurally impossible, not just something to remember to avoid.

---

## 4. Summary checklist

- [ ] `npm install` the three Fontsource packages (or download the three variable `.woff2` files for `next/font/local`)
- [ ] Import/configure them in `app/layout.tsx`
- [ ] Map `--font-serif` / `--font-sans` / `--font-mono` into `tailwind.config.js`
- [ ] Keep each font's `OFL.txt` license in the repo
- [ ] Confirm in DevTools Network tab: zero requests to `fonts.googleapis.com` / `fonts.gstatic.com`
- [ ] Add `font-src 'self'` to your CSP header as a structural guarantee

Once this is done, the app looks identical to a Google-Fonts-linked version — same typefaces, same weights — but every byte is served from your own infrastructure, with nothing about your users' visits reported to Google.
