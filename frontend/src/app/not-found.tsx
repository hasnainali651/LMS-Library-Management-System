import Link from "next/link";
import { Icon } from "@/components/ui/Icon";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-[var(--neo-bg)] px-4 py-16">
      <section
        aria-labelledby="not-found-title"
        className="w-full max-w-lg text-center"
      >
        <svg
          viewBox="0 0 120 100"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="mx-auto mb-6 h-24 w-28 text-[var(--gold-600)]"
          aria-hidden="true"
        >
          <path d="M60 39C47 30 30 28 12 31v51c18-3 35-1 48 8 13-9 30-11 48-8V31c-8-1-15-1-22 0M60 39v51" />
          <path d="M24 46c9-1 17 1 24 5M24 59c9-1 17 1 24 5M73 61c8-3 15-4 23-3M73 73c8-3 15-4 23-3" />
          <circle cx="77" cy="23" r="19" className="fill-[var(--neo-bg)]" />
          <path d="M71 18a6 6 0 0 1 12 0c0 4-6 4-6 8M77 32h.01" />
        </svg>
        <p className="mb-2 text-[13px] font-semibold text-[var(--gold-600)]">
          Error 404
        </p>
        <h1
          id="not-found-title"
          className="text-[28px] font-bold tracking-tight text-[var(--ink-900)]"
        >
          This page isn’t on the shelf
        </h1>
        <p className="mt-4 text-[15px] leading-relaxed text-[var(--ink-500)]">
          The page may have moved, or the link may be incorrect. Search the
          catalog to find your next read.
        </p>
        <form
          action="/search"
          method="get"
          role="search"
          className="mt-8 text-left"
        >
          <label
            htmlFor="not-found-search"
            className="mb-2 block text-[13px] font-medium text-[var(--ink-700)]"
          >
            Search the library
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              id="not-found-search"
              name="q"
              type="search"
              placeholder="Title, author, or ISBN"
              className="input min-h-12 min-w-0 flex-1"
            />
            <button type="submit" className="btn btn-primary min-h-12">
              <Icon name="search" className="h-4 w-4" aria-hidden="true" />
              Search
            </button>
          </div>
        </form>
        <Link
          href="/dashboard"
          className="mt-6 inline-flex min-h-10 items-center gap-2 px-2 text-[13px] font-medium text-[var(--gold-600)] hover:underline"
        >
          Go to dashboard{" "}
          <Icon name="arrow-right" className="h-4 w-4" aria-hidden="true" />
        </Link>
      </section>
    </main>
  );
}
