"use client";

import React from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";

export interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = "Something went wrong",
  message = "An unexpected error occurred while loading this section.",
  onRetry,
  className,
}) => {
  return (
    <div
      className={cn(
        "neo-card mx-auto flex max-w-lg flex-col items-center justify-center p-8 text-center md:p-12",
        className,
      )}
    >
      {/* Rose stroke inside a neutral chip — colour carries meaning, it doesn't decorate. */}
      <div className="icon-chip mb-4 text-[var(--rose-500)]">
        <Icon name="alert" />
      </div>

      <h3 className="mb-1.5 font-serif text-[19px] font-semibold text-[var(--ink-900)]">
        {title}
      </h3>

      {message && (
        <p className="mb-5 max-w-sm text-[13px] leading-relaxed text-[var(--ink-500)]">
          {message}
        </p>
      )}

      {onRetry && (
        <Button
          variant="secondary"
          size="sm"
          onClick={onRetry}
          leftIcon={<Icon name="refresh" className="h-3.5 w-3.5" />}
        >
          Try Again
        </Button>
      )}
    </div>
  );
};
