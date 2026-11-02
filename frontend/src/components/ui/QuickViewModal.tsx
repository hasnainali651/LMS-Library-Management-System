"use client";

import React, { useState } from "react";
import Image from "next/image";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { cn } from "@/lib/utils";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { Icon } from "./Icon";
import { BookItem } from "./BookCard";
import { useAuthStore } from "@/store/authStore";

/* Warm ink/paper pairs for titles with no cover image — the palette has no blue
   or violet, so the stand-in stays inside it. */
const COVER_PALETTES = [
  ["#2B2320", "#6B6354"],
  ["#241F14", "#8C6E14"],
  ["#1E2E26", "#3F6B52"],
  ["#2C1B20", "#B5485A"],
  ["#1B262E", "#3E6E8E"],
  ["#2E2415", "#C9A227"],
];

function hashTitle(title: string): number {
  let h = 0;
  for (let i = 0; i < title.length; i++)
    h = (h * 31 + title.charCodeAt(i)) >>> 0;
  return h % COVER_PALETTES.length;
}

const StarRating: React.FC<{ rating?: number; count?: number }> = ({
  rating = 0,
  count = 0,
}) => (
  <div className="flex items-center gap-1.5">
    {Array.from({ length: 5 }, (_, i) => (
      <Icon
        key={i}
        name="star"
        className={cn(
          "h-3.5 w-3.5",
          i < Math.round(rating)
            ? "fill-[var(--gold-500)] stroke-[var(--gold-500)]"
            : "fill-none stroke-[var(--ink-300)]",
        )}
      />
    ))}
    {count > 0 && (
      <span className="text-[12px] text-[var(--ink-500)] tabular-nums">
        ({count})
      </span>
    )}
  </div>
);

export interface QuickViewBook extends BookItem {
  publishedYear?: number;
  language?: string;
  publisher?: string;
  description?: string;
  rating?: number;
  reviewCount?: number;
  categories?: string[];
}

export interface QuickViewModalProps {
  book: QuickViewBook | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onBorrow?: (book: QuickViewBook) => void;
  onWaitlist?: (book: QuickViewBook) => void;
  onViewDetail?: (book: QuickViewBook) => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({
  book,
  open,
  onOpenChange,
  onBorrow,
  onWaitlist,
  onViewDetail,
}) => {
  const { user } = useAuthStore();
  const [descExpanded, setDescExpanded] = useState(false);

  if (!book) return null;

  const palette = COVER_PALETTES[hashTitle(book.title)];
  const authorsStr = Array.isArray(book.authors)
    ? book.authors.join(", ")
    : book.authors;
  const isAvailable = (book.availableCopies ?? 0) > 0;
  const isStudent = user?.role === "student";

  const description =
    book.description ?? "No detailed description available for this title.";
  const truncated = description.length > 240;

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[rgba(28,25,18,0.5)] backdrop-blur-sm data-[state=open]:animate-fade-in data-[state=closed]:animate-out data-[state=closed]:fade-out" />
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 overflow-y-auto">
          <DialogPrimitive.Content className="relative w-full max-w-2xl overflow-hidden rounded-[var(--radius-md)] bg-[var(--neo-bg)] text-[var(--ink-900)] [box-shadow:var(--neo-raised-lg)] outline-none duration-200 data-[state=open]:animate-slide-up data-[state=closed]:animate-out">
            {/* Close Button */}
            <DialogPrimitive.Close className="absolute top-4 right-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-[var(--neo-bg)] text-[var(--ink-700)] transition-colors hover:text-[var(--ink-900)] active:scale-[0.97]">
              <Icon name="close" className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </DialogPrimitive.Close>

            <div className="flex flex-col sm:flex-row">
              {/* Cover */}
              <div
                className="relative flex h-56 shrink-0 items-center justify-center overflow-hidden sm:h-auto sm:min-h-full sm:w-52"
                style={{
                  background: `linear-gradient(135deg, ${palette[0]}, ${palette[1]})`,
                }}
              >
                {book.coverImage ? (
                  <Image
                    src={book.coverImage}
                    alt={book.title}
                    fill
                    sizes="(max-width: 640px) 100vw, 208px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center gap-3 p-6 text-center text-white">
                    <span className="chip-glass flex h-16 w-16 items-center justify-center rounded-full text-white/90">
                      <Icon name="book" className="h-7 w-7" />
                    </span>
                    <p className="line-clamp-3 text-[12px] font-medium text-white/80">
                      {book.title}
                    </p>
                  </div>
                )}
                {/* Availability pill */}
                <div className="absolute bottom-3 left-3">
                  <Badge status={isAvailable ? "available" : "issued"} />
                </div>
              </div>

              {/* Information Section */}
              <div className="flex min-w-0 flex-1 flex-col justify-between p-6">
                <div>
                  <DialogPrimitive.Title className="pr-8 font-serif text-[24px] font-semibold leading-snug text-[var(--ink-900)]">
                    {book.title}
                  </DialogPrimitive.Title>

                  <p className="mt-1 text-[13px] text-[var(--ink-500)]">
                    by{" "}
                    <span className="font-semibold text-[var(--gold-600)]">
                      {authorsStr}
                    </span>
                  </p>

                  {/* Rating */}
                  {(book.rating ?? 0) > 0 && (
                    <div className="mt-2">
                      <StarRating
                        rating={book.rating}
                        count={book.reviewCount}
                      />
                    </div>
                  )}

                  {/* Metadata */}
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[12px] font-medium text-[var(--ink-500)]">
                    {book.publishedYear && (
                      <span>Year: {book.publishedYear}</span>
                    )}
                    {book.language && (
                      <span className="capitalize">Lang: {book.language}</span>
                    )}
                    {book.publisher && <span>Pub: {book.publisher}</span>}
                    {book.isbn && (
                      <span className="font-mono text-[11px]">
                        ISBN: {book.isbn}
                      </span>
                    )}
                  </div>

                  {/* Categories — neutral pills; colour is reserved for state. */}
                  {(book.categories ?? (book.category ? [book.category] : []))
                    .length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {(book.categories ?? [book.category!]).map((c) => (
                        <Badge key={c}>{c}</Badge>
                      ))}
                    </div>
                  )}

                  {/* Description */}
                  <div className="mt-4">
                    <p className="text-[13px] leading-relaxed text-[var(--ink-700)]">
                      {truncated && !descExpanded
                        ? description.slice(0, 240) + "…"
                        : description}
                    </p>
                    {truncated && (
                      <button
                        type="button"
                        onClick={() => setDescExpanded((v) => !v)}
                        className="mt-1 text-[12px] font-semibold text-[var(--gold-600)] hover:underline"
                      >
                        {descExpanded ? "Show less" : "Read more"}
                      </button>
                    )}
                  </div>

                  {/* Shelf Location */}
                  {book.shelfLocation && (
                    <div className="mt-4 flex items-center gap-1.5 text-[12px] text-[var(--ink-700)]">
                      <Icon
                        name="map-pin"
                        className="h-3.5 w-3.5 shrink-0 text-[var(--gold-600)]"
                      />
                      <span>
                        Shelf:{" "}
                        <strong className="font-mono text-[var(--ink-900)]">
                          {book.shelfLocation}
                        </strong>
                      </span>
                    </div>
                  )}
                </div>

                {/* Actions Footer */}
                <div className="mt-5 flex items-center gap-3 border-t border-[var(--neo-dark)] pt-5">
                  {isAvailable ? (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => onBorrow?.(book)}
                      leftIcon={
                        <Icon name="check-circle" className="h-4 w-4" />
                      }
                      className="flex-1"
                    >
                      {isStudent ? "Request Checkout" : "Issue Book"}
                    </Button>
                  ) : (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => onWaitlist?.(book)}
                      leftIcon={<Icon name="bookmark" className="h-4 w-4" />}
                      className="flex-1"
                    >
                      Join Hold Queue
                    </Button>
                  )}
                  {onViewDetail && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onViewDetail(book)}
                    >
                      Full Details
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </DialogPrimitive.Content>
        </div>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
};
