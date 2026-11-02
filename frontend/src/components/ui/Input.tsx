import React, { forwardRef, useId } from "react";
import { cn } from "@/lib/utils";
export { NeoInput } from "./Neo";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      helperText,
      required,
      leftIcon,
      rightIcon,
      className,
      id: customId,
      disabled,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const inputId = customId || generatedId;
    const errorId = `${inputId}-error`;
    const helperId = `${inputId}-helper`;

    return (
      <div className="flex w-full flex-col gap-1.5 text-left">
        {label && (
          <label
            htmlFor={inputId}
            className="flex select-none items-center gap-1 text-[13px] font-medium text-[var(--ink-500)]"
          >
            {label}
            {required && (
              <span
                className="font-semibold text-[var(--rose-500)]"
                aria-hidden="true"
              >
                *
              </span>
            )}
          </label>
        )}

        <div className="relative flex items-center">
          {leftIcon && (
            <div className="pointer-events-none absolute left-3.5 flex items-center text-[var(--ink-500)]">
              {leftIcon}
            </div>
          )}

          {/* Inset at rest; `aria-invalid` swaps the ring to rose in globals.css. */}
          <input
            ref={ref}
            id={inputId}
            disabled={disabled}
            aria-invalid={!!error}
            aria-describedby={
              error ? errorId : helperText ? helperId : undefined
            }
            className={cn(
              "neo-input w-full text-[14px]",
              leftIcon ? "pl-10" : "pl-3.5",
              rightIcon ? "pr-10" : "pr-3.5",
              "h-10",
              className,
            )}
            {...props}
          />

          {rightIcon && (
            <div className="absolute right-3.5 flex items-center text-[var(--ink-500)]">
              {rightIcon}
            </div>
          )}
        </div>

        {error ? (
          <p
            id={errorId}
            className="flex items-center gap-1 text-[13px] font-medium text-[var(--rose-500)]"
          >
            {error}
          </p>
        ) : helperText ? (
          <p id={helperId} className="text-[13px] text-[var(--ink-500)]">
            {helperText}
          </p>
        ) : null}
      </div>
    );
  },
);

Input.displayName = "Input";
