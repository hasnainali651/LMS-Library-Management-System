import React from "react";
import { BookStatus, STATUS_STYLES } from "@/lib/tokens";
import { cn } from "@/lib/utils";
export { NeoBadge } from "./Neo";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  status?: BookStatus | string;
  color?:
    | "green"
    | "blue"
    | "amber"
    | "red"
    | "orange"
    | "gray"
    | "purple"
    | "accent"
    | "default";
  showDot?: boolean;
  inset?: boolean;
}

/**
 * Legacy colour names → the design system's flat semantic pills. The tint is
 * the one place a flat fill is correct: it carries meaning, it doesn't decorate.
 */
const COLOR_CLASSES: Record<NonNullable<BadgeProps["color"]>, string> = {
  green: "badge-success",
  blue: "badge-info",
  amber: "badge-warning",
  orange: "badge-warning",
  red: "badge-danger",
  purple: "badge-accent",
  accent: "badge-accent",
  gray: "bg-[var(--paper-200)] text-[var(--ink-700)]",
  default: "bg-[var(--paper-200)] text-[var(--ink-700)]",
};

export const Badge: React.FC<BadgeProps> = ({
  status,
  color,
  showDot = true,
  inset = false,
  children,
  className,
  ...props
}) => {
  const isStatus = status !== undefined && status in STATUS_STYLES;

  const toneClass = isStatus
    ? STATUS_STYLES[status as BookStatus].badge
    : COLOR_CLASSES[color ?? "default"];

  const label =
    children ??
    (isStatus ? status!.charAt(0).toUpperCase() + status!.slice(1) : null);

  return (
    <span
      className={cn(
        "badge",
        toneClass,
        /* Legacy "pressed in" variant — the neomorphic reading of selected. */
        inset && "[box-shadow:var(--neo-inset-sm)]",
        className,
      )}
      {...props}
    >
      {showDot && (
        <span
          className="h-1.5 w-1.5 shrink-0 rounded-full bg-current"
          aria-hidden="true"
        />
      )}
      <span>{label}</span>
    </span>
  );
};
