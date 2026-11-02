"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { Button } from "./Button";
import { Icon } from "./Icon";

export interface PaginationProps {
  page: number;
  totalPages: number;
  pageSize?: number;
  pageSizeOptions?: number[];
  totalItems?: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  className?: string;
}

export const Pagination: React.FC<PaginationProps> = ({
  page,
  totalPages,
  pageSize = 10,
  pageSizeOptions = [10, 20, 50],
  totalItems,
  onPageChange,
  onPageSizeChange,
  className,
}) => {
  const safeTotalPages = Math.max(1, totalPages);

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    if (safeTotalPages <= 7) {
      for (let i = 1; i <= safeTotalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (page > 3) pages.push("ellipsis-start");

      const start = Math.max(2, page - 1);
      const end = Math.min(safeTotalPages - 1, page + 1);
      for (let i = start; i <= end; i++) {
        pages.push(i);
      }

      if (page < safeTotalPages - 2) pages.push("ellipsis-end");
      pages.push(safeTotalPages);
    }
    return pages;
  };

  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row items-center justify-between gap-4 py-3 px-2 select-none",
        className,
      )}
    >
      <div className="flex items-center gap-3 text-[12px] font-medium text-[var(--ink-500)]">
        {totalItems !== undefined && (
          <span>
            Total{" "}
            <strong className="font-semibold text-[var(--ink-900)] tabular-nums">
              {totalItems}
            </strong>{" "}
            items
          </span>
        )}
        {onPageSizeChange && (
          <div className="flex items-center gap-1.5">
            <span>Show:</span>
            <select
              aria-label="Select page size"
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="h-8 cursor-pointer rounded-[var(--neo-r-sm)] border-none bg-[var(--neo-bg)] px-2 text-[12px] text-[var(--ink-900)] [box-shadow:var(--neo-inset-sm)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold-500)]"
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt} / page
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          aria-label="Previous page"
          className="h-8 px-2.5"
        >
          <Icon name="chevron-left" className="h-4 w-4" />
        </Button>

        <div className="flex items-center gap-1.5">
          {getPageNumbers().map((p, idx) => {
            if (typeof p === "string") {
              return (
                <span
                  key={`ellipsis-${idx}`}
                  className="px-1 text-[12px] text-[var(--ink-500)] select-none"
                >
                  …
                </span>
              );
            }

            /* The current page reads as pressed in, never as a colour fill. */
            const isActive = p === page;
            return (
              <button
                key={p}
                type="button"
                onClick={() => onPageChange(p)}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "h-8 min-w-[2rem] rounded-[var(--neo-r-sm)] bg-[var(--neo-bg)] px-2 text-[12px] font-semibold tabular-nums transition-[box-shadow,color]",
                  isActive
                    ? "text-[var(--gold-600)] [box-shadow:var(--neo-inset-sm)]"
                    : "text-[var(--ink-700)] [box-shadow:var(--neo-raised-sm)] hover:text-[var(--ink-900)] active:[box-shadow:var(--neo-inset-sm)]",
                )}
              >
                {p}
              </button>
            );
          })}
        </div>

        <Button
          variant="secondary"
          size="sm"
          disabled={page >= safeTotalPages}
          onClick={() => onPageChange(page + 1)}
          aria-label="Next page"
          className="h-8 px-2.5"
        >
          <Icon name="chevron-right" className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};
