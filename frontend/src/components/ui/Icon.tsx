import React from "react";
import { cn } from "@/lib/utils";

/**
 * Athenaeum LMS icon system — lms-design-system.md.
 *
 * Icons are hand-drawn, one path set per icon, drawn once as `<symbol>`s and
 * placed with `<use>`. Density is 24×24, 1.75px stroke, rounded join and cap.
 * Never an icon font, and never a generic icon library.
 *
 * Colour comes from `currentColor` via the wrapper's `color` / a `stroke-*`
 * utility — never a hardcoded `stroke=` per instance. Size comes from the
 * `.icon` class (18×18 by default) or a `size-*` / `w-* h-*` override.
 */
export type IconName =
  | "book"
  | "bookmark"
  | "clock"
  | "coin"
  | "calendar"
  | "bell"
  | "heart"
  | "star"
  | "search"
  | "user"
  | "chart"
  | "plus"
  | "barcode"
  | "logout"
  | "grid"
  /* UI glyphs the primitives need — same 24×24 / 1.75px hand-drawn style. */
  | "chevron-down"
  | "close"
  | "sort"
  | "arrow-up"
  | "arrow-down"
  | "minus"
  | "trend-up"
  | "trend-down"
  | "alert"
  | "refresh"
  | "inbox"
  | "map-pin"
  | "chevron-left"
  | "chevron-right"
  | "check"
  | "check-circle"
  | "cross-circle"
  | "info"
  | "warning"
  | "lock"
  | "sparkle"
  | "external-link"
  | "wifi-off"
  | "shield-alert"
  /* ── Set added for the screen migration. Same grid, same 1.75px stroke,
     same round join — one vocabulary, never a second icon style. ─────────── */
  | "book-open"
  | "book-marked"
  | "book-check"
  | "library"
  | "graduation-cap"
  | "arrow-left"
  | "arrow-right"
  | "arrow-up-right"
  | "arrow-down-right"
  | "arrow-up-down"
  | "arrows-swap"
  | "chevron-up"
  | "sort-asc"
  | "mail"
  | "send"
  | "phone"
  | "globe"
  | "message"
  | "bell-ring"
  | "shield"
  | "shield-check"
  | "key"
  | "user-plus"
  | "user-check"
  | "user-x"
  | "user-cog"
  | "users"
  | "eye"
  | "eye-off"
  | "login"
  | "settings"
  | "sliders"
  | "wrench"
  | "edit"
  | "trash"
  | "save"
  | "copy"
  | "download"
  | "upload"
  | "printer"
  | "scan"
  | "qr-code"
  | "layers"
  | "filter"
  | "camera"
  | "receipt"
  | "file-text"
  | "file-spreadsheet"
  | "archive"
  | "package"
  | "loader"
  | "home"
  | "building"
  | "landmark"
  | "map"
  | "history"
  | "calendar-check"
  | "banknote"
  | "dollar"
  | "credit-card"
  | "cart"
  | "scale"
  | "badge-alert"
  | "server-crash"
  | "cpu"
  | "monitor"
  | "database"
  | "brain"
  | "flask"
  | "calculator"
  | "atom"
  | "palette"
  | "music"
  | "drama"
  | "coffee"
  | "leaf"
  | "scroll-text"
  | "languages"
  | "hash"
  | "thumbs-up"
  | "check-check"
  | "help";

const ICON_PATHS: Record<IconName, React.ReactNode> = {
  /* borrow, book, logo mark */
  book: <path d="M4 19.5V5a2 2 0 0 1 2-2h12v15H6a2 2 0 0 0 0 4h14" />,
  /* reserve, reservations */
  bookmark: <path d="M5 3h14v18l-7-4-7 4V3z" />,
  /* overdue, fines */
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 3" />
    </>
  ),
  /* total fines */
  coin: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9 12h6M12 9v6" />
    </>
  ),
  /* due date */
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18" />
    </>
  ),
  /* notifications */
  bell: (
    <>
      <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.7 21a2 2 0 0 1-3.4 0" />
    </>
  ),
  /* wishlist */
  heart: (
    <path d="M12 21s-7.5-4.6-10-9.2C.5 8.5 2.3 5 6 5c2.1 0 3.6 1.1 4.5 2.4C11.4 6.1 12.9 5 15 5c3.7 0 5.5 3.5 4 6.8C19.5 16.4 12 21 12 21z" />
  ),
  /* rating */
  star: (
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z" />
  ),
  /* search / catalog nav */
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.3-4.3" />
    </>
  ),
  /* member */
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8" />
    </>
  ),
  /* reports / analytics */
  chart: <path d="M4 20V10M12 20V4M20 20v-7" />,
  /* add book / member */
  plus: <path d="M12 5v14M5 12h14" />,
  /* scan ISBN */
  barcode: <path d="M4 4v16M8 4v16M11 4v16M14 4v16M18 4v16M21 4v16" />,
  /* log out */
  logout: (
    <>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="M16 17l5-5-5-5" />
      <path d="M21 12H9" />
    </>
  ),
  /* dashboard nav — four rounded tiles */
  grid: (
    <>
      <rect x="3" y="3" width="7" height="9" rx="1.5" />
      <rect x="14" y="3" width="7" height="5" rx="1.5" />
      <rect x="14" y="12" width="7" height="9" rx="1.5" />
      <rect x="3" y="16" width="7" height="5" rx="1.5" />
    </>
  ),

  /* ── UI glyphs ──────────────────────────────────────────────────────────── */
  /* select affordance */
  "chevron-down": <path d="M6 9l6 6 6-6" />,
  /* dismiss */
  close: <path d="M6 6l12 12M18 6L6 18" />,
  /* unsorted column */
  sort: <path d="M8 9l4-4 4 4M16 15l-4 4-4-4" />,
  /* sorted ascending */
  "arrow-up": <path d="M12 19V5M5 12l7-7 7 7" />,
  /* sorted descending */
  "arrow-down": <path d="M12 5v14M19 12l-7 7-7-7" />,
  /* no change */
  minus: <path d="M5 12h14" />,
  /* positive delta */
  "trend-up": (
    <>
      <path d="M3 17l6-6 4 4 8-8" />
      <path d="M17 7h4v4" />
    </>
  ),
  /* negative delta */
  "trend-down": (
    <>
      <path d="M3 7l6 6 4-4 8 8" />
      <path d="M17 17h4v-4" />
    </>
  ),
  /* error / warning callout */
  alert: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5.5" />
      <path d="M12 16.5h.01" />
    </>
  ),
  /* retry */
  refresh: (
    <>
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
    </>
  ),
  /* empty state */
  inbox: (
    <>
      <path d="M4 13h4l2 3h4l2-3h4" />
      <path d="M6 5h12l2 8v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-4z" />
    </>
  ),
  /* shelf location */
  "map-pin": (
    <>
      <path d="M12 21s7-6.3 7-11a7 7 0 1 0-14 0c0 4.7 7 11 7 11z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  /* previous page */
  "chevron-left": <path d="M15 6l-6 6 6 6" />,
  /* next page */
  "chevron-right": <path d="M9 6l6 6-6 6" />,
  /* rule satisfied */
  check: <path d="M5 13l4 4L19 7" />,
  /* completed */
  "check-circle": (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12.5l2.5 2.5L16 9.5" />
    </>
  ),
  /* failed / removed */
  "cross-circle": (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9 9l6 6M15 9l-6 6" />
    </>
  ),
  /* informational callout */
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5.5" />
      <path d="M12 7.75h.01" />
    </>
  ),
  /* destructive / cautionary callout */
  warning: (
    <>
      <path d="M12 4l9 16H3z" />
      <path d="M12 10v4" />
      <path d="M12 17h.01" />
    </>
  ),
  /* restricted */
  lock: (
    <>
      <rect x="4" y="10" width="16" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </>
  ),
  /* AI / highlights */
  sparkle: (
    <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" />
  ),
  /* opens elsewhere */
  "external-link": (
    <>
      <path d="M14 4h6v6" />
      <path d="M20 4l-9 9" />
      <path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
    </>
  ),
  /* connection lost */
  "wifi-off": (
    <>
      <path d="M2 2l20 20" />
      <path d="M8.5 16.5a5 5 0 0 1 7 0" />
      <path d="M5 12.9a10 10 0 0 1 3.4-2.2" />
      <path d="M19 12.9a10 10 0 0 0-3.7-2.3" />
      <path d="M2 8.8a15 15 0 0 1 5.6-3.4" />
      <path d="M22 8.8a15 15 0 0 0-8.9-3.7" />
      <path d="M12 20h.01" />
    </>
  ),
  /* permissions */
  "shield-alert": (
    <>
      <path d="M12 3l7 3v5.5c0 4.4-3 8.2-7 9.5-4-1.3-7-5.1-7-9.5V6z" />
      <path d="M12 9v3.5" />
      <path d="M12 16h.01" />
    </>
  ),

  /* ── Set added for the screen migration ─────────────────────────────────── */
  /* open book — reading, catalog detail */
  "book-open": (
    <>
      <path d="M12 7v13" />
      <path d="M12 7c0-1.7-2-3-4.5-3H3v13h4.5C10 17 12 18.3 12 20" />
      <path d="M12 7c0-1.7 2-3 4.5-3H21v13h-4.5C14 17 12 18.3 12 20" />
    </>
  ),
  /* saved reading position */
  "book-marked": (
    <>
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      <path d="M10 2v7l2.5-2 2.5 2V2" />
    </>
  ),
  /* returned / completed loan */
  "book-check": (
    <>
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      <path d="M9.5 9.5l2 2 3.5-4" />
    </>
  ),
  /* library shelves */
  library: (
    <>
      <path d="M5 21V4a1 1 0 0 1 1-1h11a1 1 0 0 1 1 1v17" />
      <path d="M3 21h18" />
      <path d="M8.5 3v18M13 3v18" />
    </>
  ),
  /* student / members */
  "graduation-cap": (
    <>
      <path d="M2 9l10-5 10 5-10 5z" />
      <path d="M6 11.5V17c0 1.1 2.7 2.5 6 2.5s6-1.4 6-2.5v-5.5" />
      <path d="M22 9v5" />
    </>
  ),
  /* back */
  "arrow-left": <path d="M19 12H5M12 19l-7-7 7-7" />,
  /* forward */
  "arrow-right": <path d="M5 12h14M12 5l7 7-7 7" />,
  /* outbound link */
  "arrow-up-right": (
    <>
      <path d="M7 17L17 7" />
      <path d="M9 7h8v8" />
    </>
  ),
  /* inbound link */
  "arrow-down-right": (
    <>
      <path d="M7 7l10 10" />
      <path d="M17 9v8H9" />
    </>
  ),
  /* sort both directions */
  "arrow-up-down": (
    <>
      <path d="M7 20V4" />
      <path d="M3.5 7.5L7 4l3.5 3.5" />
      <path d="M17 4v16" />
      <path d="M13.5 16.5L17 20l3.5-3.5" />
    </>
  ),
  /* swap / transfer */
  "arrows-swap": (
    <>
      <path d="M8 3L4 7l4 4" />
      <path d="M4 7h16" />
      <path d="M16 21l4-4-4-4" />
      <path d="M20 17H4" />
    </>
  ),
  /* collapse / expand */
  "chevron-up": <path d="M6 15l6-6 6 6" />,
  /* sorted A–Z */
  "sort-asc": (
    <>
      <path d="M11 5h10M11 9h7M11 13h4" />
      <path d="M3 17l3 3 3-3" />
      <path d="M6 20V4" />
    </>
  ),
  /* email */
  mail: (
    <>
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="M2.5 6.5l9.5 6 9.5-6" />
    </>
  ),
  /* send / submit */
  send: (
    <>
      <path d="M21.5 2.5l-9 19-3-8-8-3z" />
      <path d="M21.5 2.5L11 13" />
    </>
  ),
  /* phone number */
  phone: (
    <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.4 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />
  ),
  /* language / region */
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18z" />
    </>
  ),
  /* comment */
  message: (
    <path d="M21 15a2 2 0 0 1-2 2H8l-4 4V5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2z" />
  ),
  /* active notification */
  "bell-ring": (
    <>
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
      <path d="M4 2C2.8 3.7 2 5.5 2 8M22 8c0-2.5-.8-4.3-2-6" />
    </>
  ),
  /* security */
  shield: <path d="M12 3l7 3v5.5c0 4.4-3 8.2-7 9.5-4-1.3-7-5.1-7-9.5V6z" />,
  /* verified */
  "shield-check": (
    <>
      <path d="M12 3l7 3v5.5c0 4.4-3 8.2-7 9.5-4-1.3-7-5.1-7-9.5V6z" />
      <path d="M9 11.5l2 2 4-4" />
    </>
  ),
  /* credential */
  key: (
    <>
      <circle cx="7.5" cy="16.5" r="4.5" />
      <path d="M10.7 13.3L21 3" />
      <path d="M17 7.5l2.5 2.5M20 4.5l2 2" />
    </>
  ),
  /* add member */
  "user-plus": (
    <>
      <circle cx="9" cy="8" r="4" />
      <path d="M2 21c0-3.9 3.1-7 7-7s7 3.1 7 7" />
      <path d="M19 8v6M16 11h6" />
    </>
  ),
  /* approved member */
  "user-check": (
    <>
      <circle cx="9" cy="8" r="4" />
      <path d="M2 21c0-3.9 3.1-7 7-7s7 3.1 7 7" />
      <path d="M16 12l2 2 4-4" />
    </>
  ),
  /* suspended member */
  "user-x": (
    <>
      <circle cx="9" cy="8" r="4" />
      <path d="M2 21c0-3.9 3.1-7 7-7s7 3.1 7 7" />
      <path d="M17 11l5 5M22 11l-5 5" />
    </>
  ),
  /* member settings */
  "user-cog": (
    <>
      <circle cx="9" cy="8" r="4" />
      <path d="M2 21c0-3.9 3.1-7 7-7h1" />
      <circle cx="18" cy="17.5" r="2.5" />
      <path d="M18 13.5v1M18 20.5v1M22 17.5h-1M14 17.5h1M20.8 14.7l-.7.7M15.9 19.6l-.7.7M20.8 20.3l-.7-.7M15.9 15.4l-.7-.7" />
    </>
  ),
  /* members list */
  users: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 21c0-3.6 2.9-6.5 6.5-6.5s6.5 2.9 6.5 6.5" />
      <path d="M16.5 5.2a3.5 3.5 0 0 1 0 6.6" />
      <path d="M18.5 14.6c2 .9 3.5 2.8 3.5 5.4" />
    </>
  ),
  /* reveal */
  eye: (
    <>
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  /* conceal */
  "eye-off": (
    <>
      <path d="M2 2l20 20" />
      <path d="M6.7 6.7C3.9 8.5 2 12 2 12s3.6 7 10 7c2 0 3.7-.5 5.2-1.3" />
      <path d="M9.9 4.2A10 10 0 0 1 12 4c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.5 4.3" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    </>
  ),
  /* sign in */
  login: (
    <>
      <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
      <path d="M10 17l5-5-5-5" />
      <path d="M15 12H3" />
    </>
  ),
  /* settings */
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
    </>
  ),
  /* filters */
  sliders: (
    <>
      <path d="M4 7h5M13 7h7M4 17h9M17 17h3" />
      <circle cx="11" cy="7" r="2" />
      <circle cx="15" cy="17" r="2" />
    </>
  ),
  /* maintenance */
  wrench: (
    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-8 8l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 8-8l-3.8 3.8z" />
  ),
  /* edit */
  edit: (
    <>
      <path d="M11 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-6" />
      <path d="M18.4 2.6a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4z" />
    </>
  ),
  /* delete */
  trash: (
    <>
      <path d="M3 6h18" />
      <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
    </>
  ),
  /* save */
  save: (
    <>
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
      <path d="M17 21v-8H7v8" />
      <path d="M7 3v5h8" />
    </>
  ),
  /* duplicate */
  copy: (
    <>
      <rect x="9" y="9" width="12" height="12" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </>
  ),
  /* export */
  download: (
    <>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <path d="M7 10l5 5 5-5" />
      <path d="M12 15V3" />
    </>
  ),
  /* import */
  upload: (
    <>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <path d="M17 8l-5-5-5 5" />
      <path d="M12 3v12" />
    </>
  ),
  /* print spine labels */
  printer: (
    <>
      <path d="M6 9V3h12v6" />
      <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
      <rect x="6" y="14" width="12" height="8" rx="1" />
    </>
  ),
  /* scan barcode */
  scan: (
    <>
      <path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2" />
      <path d="M3 12h18" />
    </>
  ),
  /* scan code */
  "qr-code": (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <path d="M14 14h3v3h-3zM21 14v3M18 21h3M14 21h1" />
    </>
  ),
  /* collections */
  layers: (
    <>
      <path d="M12 2L2 7l10 5 10-5z" />
      <path d="M2 12l10 5 10-5" />
      <path d="M2 17l10 5 10-5" />
    </>
  ),
  /* narrow results */
  filter: <path d="M3 5h18l-7 8v6l-4 2v-8z" />,
  /* capture cover */
  camera: (
    <>
      <path d="M4 7h2.5l1.5-2.5h8L17.5 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z" />
      <circle cx="12" cy="13" r="3.5" />
    </>
  ),
  /* fine receipt */
  receipt: (
    <>
      <path d="M5 2h14v20l-3-2-2 2-2-2-2 2-2-2-3 2z" />
      <path d="M9 7h6M9 11h6" />
    </>
  ),
  /* document */
  "file-text": (
    <>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
      <path d="M9 13h6M9 17h4" />
    </>
  ),
  /* report / export */
  "file-spreadsheet": (
    <>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
      <path d="M8 13h8M8 17h8M12 13v8" />
    </>
  ),
  /* archive */
  archive: (
    <>
      <rect x="2" y="4" width="20" height="5" rx="1" />
      <path d="M4 9v10a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V9" />
      <path d="M10 13h4" />
    </>
  ),
  /* shelf audit */
  package: (
    <>
      <path d="M21 8l-9-5-9 5v8l9 5 9-5z" />
      <path d="M3 8l9 5 9-5" />
      <path d="M12 13v8" />
    </>
  ),
  /* pending */
  loader: (
    <path d="M12 3v3M12 18v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M3 12h3M18 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" />
  ),
  /* home */
  home: (
    <>
      <path d="M3 10.5L12 3l9 7.5" />
      <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
      <path d="M9.5 21v-6h5v6" />
    </>
  ),
  /* branch */
  building: (
    <>
      <rect x="4" y="2" width="16" height="20" rx="1.5" />
      <path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2" />
      <path d="M10 22v-3h4v3" />
    </>
  ),
  /* institution */
  landmark: (
    <>
      <path d="M3 22h18" />
      <path d="M4 10h16" />
      <path d="M6 10v9M10 10v9M14 10v9M18 10v9" />
      <path d="M12 2L3 7h18z" />
    </>
  ),
  /* map */
  map: (
    <>
      <path d="M3 6.5L9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20z" />
      <path d="M9 4v13.5M15 6.5V20" />
    </>
  ),
  /* activity log */
  history: (
    <>
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
      <path d="M12 8v4l3 2" />
    </>
  ),
  /* confirmed reservation */
  "calendar-check": (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18" />
      <path d="M9 15.5l2 2 4-4" />
    </>
  ),
  /* payment */
  banknote: (
    <>
      <rect x="2" y="6" width="20" height="12" rx="2" />
      <circle cx="12" cy="12" r="2.5" />
      <path d="M6 12h.01M18 12h.01" />
    </>
  ),
  /* fine amount */
  dollar: (
    <>
      <path d="M12 2v20" />
      <path d="M17 6.5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6.5" />
    </>
  ),
  /* membership */
  "credit-card": (
    <>
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <path d="M2 10h20" />
      <path d="M6 15h4" />
    </>
  ),
  /* acquisitions */
  cart: (
    <>
      <circle cx="9" cy="20" r="1.5" />
      <circle cx="18" cy="20" r="1.5" />
      <path d="M2 3h2.5l2.2 11.5a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.2L21 7H5.5" />
    </>
  ),
  /* balance / value */
  scale: (
    <>
      <path d="M12 3v17M8 20h8M5 7h14" />
      <path d="M5 7L2.5 13.5h5zM19 7l-2.5 6.5h5z" />
    </>
  ),
  /* overdue alert */
  "badge-alert": (
    <>
      <path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76z" />
      <path d="M12 8v4M12 16h.01" />
    </>
  ),
  /* outage */
  "server-crash": (
    <>
      <rect x="2" y="3" width="20" height="7" rx="2" />
      <rect x="2" y="14" width="20" height="7" rx="2" />
      <path d="M6 6.5h.01M6 17.5h.01" />
    </>
  ),
  /* processing */
  cpu: (
    <>
      <rect x="6" y="6" width="12" height="12" rx="2" />
      <rect x="9.5" y="9.5" width="5" height="5" rx="1" />
      <path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3" />
    </>
  ),
  /* workstation */
  monitor: (
    <>
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <path d="M8 21h8M12 17v4" />
    </>
  ),
  /* catalog records */
  database: (
    <>
      <ellipse cx="12" cy="6" rx="8" ry="3" />
      <path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6" />
      <path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" />
    </>
  ),
  /* AI summaries */
  brain: (
    <>
      <path d="M9.5 3A3.5 3.5 0 0 0 6 6.5 3 3 0 0 0 4 9.3a3 3 0 0 0 1.5 2.6A3 3 0 0 0 5 14.5 3 3 0 0 0 7.5 17.4 3.5 3.5 0 0 0 11 21V3.5A2.5 2.5 0 0 0 9.5 3z" />
      <path d="M14.5 3A3.5 3.5 0 0 1 18 6.5a3 3 0 0 1 2 2.8 3 3 0 0 1-1.5 2.6A3 3 0 0 1 19 14.5a3 3 0 0 1-2.5 2.9A3.5 3.5 0 0 1 13 21V3.5A2.5 2.5 0 0 1 14.5 3z" />
    </>
  ),
  /* research */
  flask: (
    <>
      <path d="M9 3h6M10 3v6.5L5.5 17a2 2 0 0 0 1.7 3h9.6a2 2 0 0 0 1.7-3L14 9.5V3" />
      <path d="M7.5 14h9" />
    </>
  ),
  /* fines total */
  calculator: (
    <>
      <rect x="4" y="2" width="16" height="20" rx="2" />
      <path d="M8 6h8" />
      <path d="M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h4" />
    </>
  ),
  /* science / technology */
  atom: (
    <>
      <circle cx="12" cy="12" r="1.5" />
      <ellipse cx="12" cy="12" rx="9" ry="4" />
      <ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(60 12 12)" />
      <ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(120 12 12)" />
    </>
  ),
  /* art & design */
  palette: (
    <>
      <path d="M12 3a9 9 0 1 0 0 18 2 2 0 0 0 2-2 2 2 0 0 1 2-2h1.5A3.5 3.5 0 0 0 21 13.5 9 9 0 0 0 12 3z" />
      <path d="M7.5 11.5h.01M11 7.5h.01M15.5 9h.01M17.5 13h.01" />
    </>
  ),
  /* music */
  music: (
    <>
      <path d="M9 18V5l11-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="17" cy="16" r="3" />
    </>
  ),
  /* performing arts */
  drama: (
    <>
      <path d="M4 8.5A4.5 4.5 0 0 1 8.5 4h1A4.5 4.5 0 0 1 14 8.5V13a5 5 0 0 1-10 0z" />
      <path d="M6.5 9.5h.01M11.5 9.5h.01" />
      <path d="M6 12.5c1.5 1.5 4.5 1.5 6 0" />
      <path d="M17 4.5A3.5 3.5 0 0 1 20.5 8v6a4 4 0 0 1-2.5 3.7" />
    </>
  ),
  /* refreshment */
  coffee: (
    <>
      <path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" />
      <path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17" />
      <path d="M7 3v3M11 3v3M15 3v3" />
    </>
  ),
  /* nature */
  leaf: (
    <>
      <path d="M4 20c0-9 6-15 16-16 1 10-5 16-13 16z" />
      <path d="M4 20c3-4 6-7 11-9" />
    </>
  ),
  /* rare books */
  "scroll-text": (
    <>
      <path d="M6 3v15a3 3 0 0 0 3 3h10a1 1 0 0 0 1-1V5a2 2 0 0 0-2-2z" />
      <path d="M9 8h7M9 12h7M9 16h4" />
    </>
  ),
  /* languages */
  languages: (
    <>
      <path d="M3 5h8M7 3v2c0 4-2 7-5 8" />
      <path d="M5 10c1.5 2.5 3.5 4 6 4.5" />
      <path d="M12.5 21l4-10 4 10" />
      <path d="M14 17h5" />
    </>
  ),
  /* call number */
  hash: <path d="M4 9h16M4 15h16M10 3L8 21M16 3l-2 18" />,
  /* recommend */
  "thumbs-up": (
    <>
      <path d="M7 21H5a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2h2z" />
      <path d="M7 11l4.5-8a2 2 0 0 1 3.5 1.5V9h4.2a2 2 0 0 1 2 2.4l-1.2 7A2 2 0 0 1 18 20H7z" />
    </>
  ),
  /* bulk complete */
  "check-check": (
    <>
      <path d="M2 13l4 4L14 7" />
      <path d="M12 17l1 1 8-8" />
    </>
  ),
  /* help */
  help: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-.9.8-.9 1.4v.3" />
      <path d="M12 17h.01" />
    </>
  ),
};

export const ICON_NAMES = Object.keys(ICON_PATHS) as IconName[];

/**
 * Renders the whole set once as `<symbol>`s. Mount a single instance near the
 * app root — every `<Icon/>` on the page then references these paths instead of
 * repeating them.
 */
export function IconSprite() {
  return (
    <svg
      width="0"
      height="0"
      style={{ position: "absolute", overflow: "hidden" }}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        {ICON_NAMES.map((name) => (
          <symbol key={name} id={`ic-${name}`} viewBox="0 0 24 24">
            {ICON_PATHS[name]}
          </symbol>
        ))}
      </defs>
    </svg>
  );
}

export interface IconProps extends React.SVGProps<SVGSVGElement> {
  name: IconName;
  /** Accessible name. Omit to render the icon as decorative (aria-hidden). */
  label?: string;
}

export function Icon({ name, label, className, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("icon", className)}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      {...props}
    >
      <use href={`#ic-${name}`} />
    </svg>
  );
}

/** An icon component that accepts the classes a slot hands it. */
export type IconComponent = React.ComponentType<{
  className?: string;
  "aria-hidden"?: boolean;
}>;

/**
 * A sprite icon name, an icon component, or a rendered element. Primitives take
 * this so a screen can pass a named sprite icon while still-unmigrated screens
 * keep passing their existing components and elements.
 */
export type IconSource = IconName | IconComponent | React.ReactElement;

export function IconSlot({
  source,
  className,
}: {
  source: IconSource;
  className?: string;
}) {
  if (typeof source === "string") {
    return <Icon name={source} className={className} />;
  }
  if (React.isValidElement(source)) {
    return source;
  }
  const Component = source;
  return <Component className={className} aria-hidden />;
}
