"use client";

import React, { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Icon } from "./Icon";
import type { BookStatus } from "@/lib/tokens";

export interface BookItem {
  _id: string;
  title: string;
  authors: string[] | string;
  coverImage?: string;
  isbn?: string;
  /** Falls back to the genre list when `genres` is not supplied. */
  category?: string;
  genres?: string[];
  /** 0–5. The resting chip reads `★ 4.3/5`; hover crossfades to the star track. */
  rating?: number;
  wishlisted?: boolean;
  status?: BookStatus | string;
  availableCopies?: number;
  totalCopies?: number;
  shelfLocation?: string;
  aiSummary?: string;
}

export interface BookCardProps {
  book: BookItem;
  /** Only the leading cards in a grid load their cover eagerly. */
  index?: number;
  /** Related-title rails and other below-the-fold grids stay lazy. */
  priority?: boolean;
  /** Actions for the hover bar, revealed with the full title. */
  actionButtons?: React.ReactNode;
  onSelect?: (book: BookItem) => void;
  onWishlistToggle?: (book: BookItem, wishlisted: boolean) => void;
  className?: string;
}

const STATUS_LABEL: Record<BookStatus, string> = {
  available: "Available",
  issued: "Issued",
  reserved: "Reserved",
  lost: "Lost",
  damaged: "Damaged",
  retired: "Retired",
};

/* The design system dot-codes the top-right status chip success / accent / info. */
const STATUS_DOT: Record<BookStatus, string> = {
  available: "success",
  issued: "accent",
  reserved: "info",
  lost: "danger",
  damaged: "warning",
  retired: "neutral",
};

/* Stand-in covers for books with no cover image. Warm ink/paper gradients drawn
   from the palette — there is no blue or violet in the system to fall back on. */
const COVER_GRADIENTS = [
  "linear-gradient(145deg,#1C1912 0%,#413A2E 55%,#6B6354 100%)",
  "linear-gradient(145deg,#241F14 0%,#6B4A1F 55%,#C9A227 100%)",
  "linear-gradient(145deg,#1E2E26 0%,#2F5440 55%,#4A7A5C 100%)",
  "linear-gradient(145deg,#1B262E 0%,#2C5470 55%,#3E6E8E 100%)",
  "linear-gradient(145deg,#2C1B20 0%,#7A3040 55%,#B5485A 100%)",
  "linear-gradient(145deg,#2E2415 0%,#6E5A16 55%,#8C6E14 100%)",
];

function coverGradient(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash << 5) - hash + id.charCodeAt(i);
    hash |= 0;
  }
  return COVER_GRADIENTS[Math.abs(hash) % COVER_GRADIENTS.length];
}

/**
 * Per-star fill widths for a 0–5 rating. Each star is clipped individually, so a
 * half star renders as a half star instead of the two rows drifting apart.
 */
function starWidths(rating: number): string[] {
  return Array.from({ length: 5 }, (_, i) => {
    const fill = Math.max(0, Math.min(1, rating - i));
    return `${fill * 100}%`;
  });
}

/**
 * The signature Athenaeum component: a photographic cover set into a soft-UI
 * card. Resting, it shows a rating chip, the availability chip and the title on
 * paper. On hover (or focus) the cover grows to fill the card, the availability
 * chip gives way to the wishlist toggle, genre tags slide in, and the full title
 * returns on a gradient glass bar.
 */
export const BookCard: React.FC<BookCardProps> = ({
  book,
  index = 0,
  priority,
  actionButtons,
  onSelect,
  onWishlistToggle,
  className,
}) => {
  const [imageError, setImageError] = useState(false);
  const [wishlisted, setWishlisted] = useState(Boolean(book.wishlisted));

  const authorsString = Array.isArray(book.authors)
    ? book.authors.join(", ")
    : book.authors || "Unknown Author";

  const rawStatus = book.status as BookStatus | undefined;
  const status: BookStatus =
    rawStatus && rawStatus in STATUS_LABEL
      ? rawStatus
      : typeof book.availableCopies === "number" && book.availableCopies > 0
        ? "available"
        : "issued";

  const genres = book.genres?.length
    ? book.genres
    : book.category
      ? [book.category]
      : [];
  const visibleGenres = genres.slice(0, 2);
  const moreCount = genres.length - visibleGenres.length;

  const rating = typeof book.rating === "number" ? book.rating : null;
  const stars = rating === null ? [] : starWidths(rating);

  return (
    <article className={cn("book-card", className)}>
      <div
        className="book-cover"
        style={{ background: coverGradient(book._id) }}
      >
        {book.coverImage && !imageError ? (
          <Image
            src={book.coverImage}
            alt={book.title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, (max-width: 1280px) 25vw, 260px"
            priority={priority ?? index < 4}
            className="object-cover"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2.5 p-4 text-center">
            <span className="chip-glass flex h-11 w-11 items-center justify-center rounded-full text-white/90">
              <Icon name="book" className="h-5 w-5" />
            </span>
            <p className="line-clamp-3 font-serif text-[13px] font-semibold leading-snug text-white/95">
              {book.title}
            </p>
          </div>
        )}

        {rating !== null && (
          <div className="rating-wrap">
            <div className="chip-glass rating-default">
              <Icon name="star" />
              <span>{rating.toFixed(1)}/5</span>
            </div>
            {/* Decorative duplicate of the chip above — the same rating, shown
                as a filled track. Hidden from assistive tech on purpose. */}
            <div className="chip-glass rating-hover" aria-hidden="true">
              {stars.map((width, i) => (
                <span key={i} className="star">
                  <span className="bg">
                    <Icon name="star" />
                  </span>
                  <span className="fill-wrap" style={{ width }}>
                    <Icon name="star" />
                  </span>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Resting fact is availability; genre is secondary, so it waits for hover. */}
        <div className="tag-single">
          <span className="chip-sm status">
            <span className={cn("status-dot", STATUS_DOT[status])} />
            {STATUS_LABEL[status]}
          </span>
        </div>

        {visibleGenres.length > 0 && (
          <div className="tag-group">
            {visibleGenres.map((genre) => (
              <span key={genre} className="chip-sm">
                {genre}
              </span>
            ))}
            {moreCount > 0 && (
              <span className="chip-sm more">{`+${moreCount} more`}</span>
            )}
          </div>
        )}

        <button
          type="button"
          className={cn("wishlist", wishlisted && "active")}
          aria-pressed={wishlisted}
          aria-label={
            wishlisted
              ? `Remove ${book.title} from wishlist`
              : `Add ${book.title} to wishlist`
          }
          onClick={() => {
            const next = !wishlisted;
            setWishlisted(next);
            onWishlistToggle?.(book, next);
          }}
        >
          <Icon name="heart" />
        </button>
      </div>

      <div className="title-zone">
        {onSelect ? (
          <button
            type="button"
            className="book-title-btn"
            onClick={() => onSelect(book)}
          >
            <h3>{book.title}</h3>
          </button>
        ) : (
          <h3>{book.title}</h3>
        )}
      </div>

      <div className="hover-title">
        <h3>{book.title}</h3>
        <p className="mt-0.5 text-[12px] leading-snug text-white/75">
          {authorsString}
        </p>
        {actionButtons && (
          <div className="mt-3 flex items-center gap-2">{actionButtons}</div>
        )}
      </div>
    </article>
  );
};
