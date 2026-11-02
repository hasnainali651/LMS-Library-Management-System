"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { Icon } from "./Icon";
import { Skeleton } from "./Skeleton";
import { EmptyState } from "./EmptyState";

export interface Column<T> {
  key: string;
  header: React.ReactNode;
  sortable?: boolean;
  className?: string;
  render?: (row: T, index: number) => React.ReactNode;
}

export interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyExtractor?: (item: T, index: number) => string | number;
  isLoading?: boolean;
  skeletonRows?: number;
  sortKey?: string;
  sortOrder?: "asc" | "desc";
  onSort?: (key: string) => void;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
  className?: string;
}

export function Table<T extends Record<string, any>>({
  columns,
  data,
  keyExtractor = (item, index) => item.id || item._id || index,
  isLoading = false,
  skeletonRows = 8,
  sortKey,
  sortOrder,
  onSort,
  emptyTitle = "No records found",
  emptyDescription = "There are no items matching your criteria at this moment.",
  emptyAction,
  className,
}: TableProps<T>) {
  if (isLoading) {
    return (
      <div className={cn("neo-card w-full overflow-hidden", className)}>
        <Skeleton variant="table" rows={skeletonRows} cols={columns.length} />
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className={cn("w-full", className)}>
        <EmptyState
          title={emptyTitle}
          description={emptyDescription}
          action={emptyAction}
        />
      </div>
    );
  }

  return (
    <div className={cn("w-full overflow-x-auto", className)}>
      <table className="data-table text-left">
        <thead>
          <tr>
            {columns.map((col) => {
              const isSorted = sortKey === col.key;
              const sortIcon = isSorted
                ? sortOrder === "asc"
                  ? "arrow-up"
                  : "arrow-down"
                : "sort";

              return (
                <th
                  key={col.key}
                  scope="col"
                  aria-sort={
                    isSorted
                      ? sortOrder === "asc"
                        ? "ascending"
                        : "descending"
                      : undefined
                  }
                  className={cn(col.className)}
                >
                  {col.sortable ? (
                    <button
                      type="button"
                      onClick={() => onSort?.(col.key)}
                      className={cn(
                        "flex w-full items-center gap-1.5 rounded-[var(--neo-r-sm)] text-left text-[12px] font-semibold text-inherit outline-none transition-colors",
                        "hover:text-[var(--ink-900)]",
                        "focus-visible:ring-2 focus-visible:ring-[var(--gold-500)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--neo-bg)]",
                      )}
                    >
                      <span>{col.header}</span>
                      <span
                        className={cn(
                          "shrink-0",
                          isSorted
                            ? "text-[var(--gold-600)]"
                            : "text-[var(--ink-300)]",
                        )}
                      >
                        <Icon name={sortIcon} className="h-3.5 w-3.5" />
                      </span>
                    </button>
                  ) : (
                    <span className="text-[12px] font-semibold">
                      {col.header}
                    </span>
                  )}
                </th>
              );
            })}
          </tr>
        </thead>

        <tbody>
          {data.map((row, index) => (
            <tr key={String(keyExtractor(row, index))}>
              {columns.map((col) => (
                <td
                  key={`${String(keyExtractor(row, index))}-${col.key}`}
                  className={cn("align-middle tabular-nums", col.className)}
                >
                  {col.render ? col.render(row, index) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export { NeoTable } from "./Neo";
