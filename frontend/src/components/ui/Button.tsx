import React, { forwardRef } from "react";
import { cn } from "@/lib/utils";
import { Spinner } from "./Neo";
export { NeoButton } from "./Neo";

export type ButtonVariant =
  | "primary"
  | "accent"
  | "secondary"
  | "default"
  | "ghost"
  | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

/* Every variant maps to a DS recipe class, so hover / active / disabled / focus
   are defined once in globals.css instead of being re-invented per usage. */
const variantStyles: Record<ButtonVariant, string> = {
  primary: "neo-btn-accent",
  accent: "neo-btn-accent",
  secondary: "neo-btn",
  default: "neo-btn",
  ghost: "neo-btn-ghost",
  danger: "neo-btn-danger",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 gap-1.5 text-[13px] rounded-[var(--neo-r-sm)]",
  md: "h-10 px-5 gap-2 text-[14px] rounded-[var(--neo-r-sm)]",
  lg: "h-12 px-6 gap-2.5 text-[15px] rounded-[var(--neo-r-sm)]",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      isLoading = false,
      leftIcon,
      rightIcon,
      className,
      disabled,
      children,
      ...props
    },
    ref,
  ) => {
    const isDisabled = disabled || isLoading;

    return (
      <button
        ref={ref}
        disabled={isDisabled}
        aria-busy={isLoading || undefined}
        className={cn(
          "inline-flex select-none items-center justify-center font-semibold outline-none",
          "focus-visible:ring-2 focus-visible:ring-[var(--gold-500)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--neo-bg)]",
          "transition-[box-shadow,transform,background-color,color] duration-150",
          variantStyles[variant] || variantStyles.secondary,
          sizeStyles[size],
          className,
        )}
        {...props}
      >
        {isLoading ? (
          <Spinner className="h-4 w-4 shrink-0" />
        ) : (
          leftIcon && (
            <span className="flex shrink-0 items-center">{leftIcon}</span>
          )
        )}
        {children && <span>{children}</span>}
        {!isLoading && rightIcon && (
          <span className="flex shrink-0 items-center">{rightIcon}</span>
        )}
      </button>
    );
  },
);

Button.displayName = "Button";
