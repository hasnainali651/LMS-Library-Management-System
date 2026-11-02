import React from "react";
import { cn } from "@/lib/utils";

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "text" | "rectangular" | "circular" | "card" | "table";
  rows?: number;
  cols?: number;
}

/* Placeholders are recessed, not tinted — the same warm neutral at a lower
   step, plus the inset shadow pair that makes it read as an empty well. */
const FILL = "bg-[var(--ink-100)]";

export const Skeleton: React.FC<SkeletonProps> = ({
  variant = "text",
  rows = 1,
  cols = 4,
  className,
  ...props
}) => {
  if (variant === "circular") {
    return (
      <div
        className={cn(
          "neo-inset-well-sm h-10 w-10 shrink-0 animate-pulse rounded-full",
          className,
        )}
        {...props}
      />
    );
  }

  if (variant === "card") {
    return (
      <div
        className={cn("neo-card animate-pulse space-y-4 p-5", className)}
        {...props}
      >
        <div className="neo-inset-well-sm h-44 w-full" />
        <div className="space-y-2">
          <div className={cn("h-4 w-3/4 rounded", FILL)} />
          <div className={cn("h-3 w-1/2 rounded", FILL)} />
        </div>
        <div className="flex items-center justify-between pt-2">
          <div className={cn("h-6 w-20 rounded-full", FILL)} />
          <div className={cn("h-8 w-24 rounded-[var(--neo-r-sm)]", FILL)} />
        </div>
      </div>
    );
  }

  if (variant === "table") {
    return (
      <div className={cn("w-full space-y-3 p-4", className)} {...props}>
        {/* Table header skeleton */}
        <div className="flex gap-4 border-b border-[var(--neo-dark)] pb-2">
          {Array.from({ length: cols }).map((_, cIdx) => (
            <div
              key={`th-skel-${cIdx}`}
              className={cn("h-4 flex-1 animate-pulse rounded", FILL)}
            />
          ))}
        </div>
        {/* Table rows skeleton */}
        {Array.from({ length: rows }).map((_, rIdx) => (
          <div
            key={`tr-skel-${rIdx}`}
            className="flex items-center gap-4 border-b border-[var(--neo-dark)] py-2.5"
          >
            {Array.from({ length: cols }).map((_, cIdx) => (
              <div
                key={`td-skel-${rIdx}-${cIdx}`}
                className={cn("h-3.5 flex-1 animate-pulse rounded", FILL)}
                style={{ width: `${Math.max(40, 100 - cIdx * 15)}%` }}
              />
            ))}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "animate-pulse rounded",
        FILL,
        variant === "text" ? "h-4 w-full" : "h-12 w-full",
        className,
      )}
      {...props}
    />
  );
};
