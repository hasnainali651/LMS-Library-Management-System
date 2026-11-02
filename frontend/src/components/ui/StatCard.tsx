import React from "react";
import { cn } from "@/lib/utils";
import { Icon, IconSlot, type IconSource } from "./Icon";
export { NeoStatCard } from "./Neo";

export interface StatCardProps extends React.HTMLAttributes<HTMLDivElement> {
  number: string | number;
  label: string;
  trend?: {
    value: string | number;
    direction?: "up" | "down" | "neutral";
    label?: string;
  };
  icon?: IconSource;
  color?: "primary" | "emerald" | "amber" | "rose" | "sky" | "purple";
}

/**
 * Colour lives in the icon's stroke only — the chip behind it stays neutral
 * relief. There is no purple in the palette, so it maps to the gold accent.
 */
const ICON_TONES: Record<NonNullable<StatCardProps["color"]>, string> = {
  primary: "text-[var(--gold-600)]",
  emerald: "text-[var(--forest-600)]",
  amber: "text-[var(--amber-600)]",
  rose: "text-[var(--rose-500)]",
  sky: "text-[var(--sky-500)]",
  purple: "text-[var(--gold-600)]",
};

export const StatCard: React.FC<StatCardProps> = ({
  number,
  label,
  trend,
  icon,
  color = "primary",
  className,
  ...props
}) => {
  const iconTone = ICON_TONES[color] ?? ICON_TONES.primary;

  return (
    <div className={cn("stat-card", className)} {...props}>
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1.5">
          <p className="stat-label">{label}</p>
          <p className="stat-value tabular-nums">{number}</p>
        </div>

        {icon && (
          <div className={cn("stat-icon", iconTone)}>
            <IconSlot source={icon} className="icon" />
          </div>
        )}
      </div>

      {trend && (
        <div className="flex items-center gap-1.5 border-t border-[var(--neo-dark)] pt-3 text-[13px]">
          {trend.direction === "up" ? (
            <span className="flex items-center gap-1 font-semibold tabular-nums text-[var(--neo-success)]">
              <Icon name="trend-up" className="h-3.5 w-3.5" />
              <span>+{trend.value}</span>
            </span>
          ) : trend.direction === "down" ? (
            <span className="flex items-center gap-1 font-semibold tabular-nums text-[var(--neo-danger)]">
              <Icon name="trend-down" className="h-3.5 w-3.5" />
              <span>{trend.value}</span>
            </span>
          ) : (
            <span className="flex items-center gap-1 font-medium text-[var(--ink-500)]">
              <Icon name="minus" className="h-3.5 w-3.5" />
              <span>{trend.value}</span>
            </span>
          )}
          {trend.label && (
            <span className="text-[var(--ink-500)]">{trend.label}</span>
          )}
        </div>
      )}
    </div>
  );
};
