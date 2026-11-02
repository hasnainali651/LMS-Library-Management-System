import React from "react";
import { cn } from "@/lib/utils";
import { IconSlot, type IconSource } from "./Icon";

export interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  icon?: IconSource;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon = "inbox",
  title,
  description,
  action,
  className,
  ...props
}) => (
  <div
    className={cn(
      "neo-card mx-auto flex max-w-lg flex-col items-center justify-center p-8 text-center md:p-12",
      className,
    )}
    {...props}
  >
    <div className="icon-chip mb-4 text-[var(--gold-600)]">
      <IconSlot source={icon} className="icon" />
    </div>

    <h3 className="mb-1.5 font-serif text-[19px] font-semibold text-[var(--ink-900)]">
      {title}
    </h3>

    {description && (
      <p className="mb-5 max-w-sm text-[13px] leading-relaxed text-[var(--ink-500)]">
        {description}
      </p>
    )}

    {action && <div className="mt-1 flex items-center gap-3">{action}</div>}
  </div>
);
