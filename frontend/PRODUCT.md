# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Community Library Patrons (Members):** General public patrons, readers, and students discovering titles across multi-genre catalogs, borrowing books, managing loan renewals, and reserving waitlisted books.
- **Librarians / Branch Staff:** Circulation managers handling checkouts, return inspections, hold-shelf fulfillment, and catalog shelf/rack assignments.
- **Library Administrators:** System managers overseeing system health, patron accounts, queue monitoring, and catalog data policies.

## Product Purpose

NextGen LMS transforms public community library operations into a modern, real-time, and friction-free service. Success means community patrons easily explore titles and manage their loans without overdue friction, while library staff automate routine circulation notices, fine management, and inventory tracking.

## Positioning

An intelligent, real-time community library platform powered by high-speed Redis caching, automated Bull background queue notifications, and AI book summaries for intuitive patron discovery.

## Operating Context

- Community library web application accessed across desktop and mobile devices.
- Circulation desk routines: book lending, return processing, hold-shelf pickups (`shelfLocation` verification), and overdue fine tracking.
- Automated background processes: daily fine updates, scheduled overdue reminder alerts, and real-time inventory synchronization.

## Capabilities and Constraints

- **Capabilities:**
  - Multi-genre catalog search and category filtering with live availability indicators.
  - Rich book records with ISBN, shelf/rack location, total vs. available copies, and AI synopses.
  - Comprehensive lending lifecycle: active loans, due date reminders, return logging, and overdue fine calculations.
  - Patron reservation and waitlist queues with position tracking and pickup deadlines.
  - Role-based authentication (Member, Librarian, Admin) with token refresh handling.
- **Constraints:**
  - Web platform built on Next.js 16 App Router (React 19, TypeScript, Tailwind CSS v4) with the custom **Athenaeum** CSS design system — see [DESIGN.md](./DESIGN.md).
  - Connects to an Express / MongoDB / Redis backend API via REST and Socket.io.

## Brand Commitments

- **Name:** NextGen LMS (Modern Library Management System).
- **Tone:** Welcoming, dependable, structured, and modern.
- **Identity Assets:** A clean book emblem mark; a warm paper-and-ink neutral palette with a single gold accent (`#C9A227`); soft-UI (neomorphic) depth in place of borders; and one hand-drawn 24×24 icon sprite. The full visual specification lives in [DESIGN.md](./DESIGN.md).

## Anti-references

- **Sterile enterprise software.** Cold slate grays, hairline rules around every region, unspaced dense admin tables, and no material or typographic warmth. This is the look the Athenaeum system is explicitly built against.
- **Neon / gaming UI.** Fully-saturated or glow-emitting colour. If a colour looks like it belongs in a gaming interface, it is wrong here.
- **2014 skeuomorphism.** Neomorphism tipped into fake leather, bevels, metallic gradients or hard dark drop shadows. Relief stays plain, warm and soft.
- **No purple or indigo.** The earlier violet/indigo accent palette and glassmorphic card styling were removed and must not return.

## Evidence on Hand

- Next.js 16 App Router routes in place: `/` (home landing), `/books`, `/search` and `/categories` (catalog discovery & AI summaries), `/dashboard` (patron & staff circulation management) with `/dashboard/{my-books,reservations,fines,members,circulation,analytics,shelf-audit}` beneath it, and `/login` (role-based authentication).
- Concrete data models for books, active loans, reservations, and user roles (`src/app/(dashboard)/dashboard/page.tsx`, `src/app/books/page.tsx`).
- Axios client configured with automatic JWT refresh token rotation (`src/lib/api.ts`).

## Product Principles

1. **Frictionless Discovery First:** Help patrons find books, understand key takeaways through AI summaries, and check physical shelf availability instantly.
2. **Zero Surprises on Loans & Fines:** Provide unmistakable clarity on due dates, return statuses, and hold pickups so patrons never face unexpected penalties.
3. **Circulation Efficiency:** Give librarians clear, high-density workflows for fast checking-in, checking-out, and hold-shelf management.
4. **Real-Time Reliability:** Keep book availability, waitlist positions, and loan statuses consistently synchronized across the entire branch.
