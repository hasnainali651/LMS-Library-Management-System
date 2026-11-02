"use client";

import React, { forwardRef } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "./Icon";

/* ─── Spinner ───────────────────────────────────────────────────────────── */
/**
 * Indeterminate progress for a control that is mid-action (a submit button).
 * Content-level loading uses `<Skeleton/>` — the design system reserves
 * spinners for controls, never for page or list loading.
 */
export function Spinner({ className }: { className?: string }) {
  return (
    <svg
      className={cn("animate-spin", className)}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <circle
        cx="12"
        cy="12"
        r="9"
        stroke="currentColor"
        strokeOpacity="0.25"
        strokeWidth="2.5"
      />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* ─── NeoCard ───────────────────────────────────────────────────────────── */
export interface NeoCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  size?: "sm" | "md" | "lg";
  inset?: boolean;
  highlighted?: boolean;
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
}

export function NeoCard({
  children,
  className = "",
  size = "md",
  inset = false,
  highlighted = false,
  onClick,
  ...props
}: NeoCardProps) {
  const sizeMap = {
    sm: inset ? "neo-inset-well-sm" : "neo-card-sm",
    md: inset ? "neo-inset-well" : "neo-card",
    lg: inset ? "neo-inset-well p-8" : "neo-card-lg",
  };
  const cls = sizeMap[size] || sizeMap.md;

  return (
    <div
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick(e as unknown as React.MouseEvent<HTMLDivElement>);
              }
            }
          : undefined
      }
      className={cn(
        cls,
        "text-[var(--ink-900)]",
        /* Highlight reads as a gold hairline, not a color fill. */
        highlighted && "neo-card-highlight",
        onClick && "neo-card-interactive select-none",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/* ─── NeoButton ─────────────────────────────────────────────────────────── */
export interface NeoButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children?: React.ReactNode;
  variant?: "default" | "accent" | "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  type?: "button" | "submit" | "reset";
  className?: string;
  loading?: boolean;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const NEO_BUTTON_SIZE: Record<"sm" | "md" | "lg", string> = {
  sm: "h-9 px-3.5 gap-1.5 text-[13px] rounded-[var(--neo-r-sm)]",
  md: "h-10 px-5 gap-2 text-[14px] rounded-[var(--neo-r-sm)]",
  lg: "h-12 px-6 gap-2.5 text-[15px] rounded-[var(--neo-r-sm)]",
};

export const NeoButton = forwardRef<HTMLButtonElement, NeoButtonProps>(
  (
    {
      children,
      variant = "default",
      size = "md",
      disabled,
      onClick,
      type = "button",
      className = "",
      loading,
      isLoading,
      leftIcon,
      rightIcon,
      ...props
    },
    ref,
  ) => {
    const isSpinning = Boolean(loading || isLoading);

    const variantClass = {
      primary: "neo-btn-accent",
      accent: "neo-btn-accent",
      secondary: "neo-btn",
      default: "neo-btn",
      ghost: "neo-btn-ghost",
      danger: "neo-btn-danger",
    }[variant];

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isSpinning}
        onClick={onClick}
        className={cn(
          "inline-flex select-none items-center justify-center font-semibold outline-none",
          "focus-visible:ring-2 focus-visible:ring-[var(--gold-500)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--neo-bg)]",
          "transition-[box-shadow,transform,background-color,color] duration-150",
          variantClass,
          NEO_BUTTON_SIZE[size],
          className,
        )}
        {...props}
      >
        {isSpinning ? (
          <Spinner className="h-4 w-4 shrink-0" />
        ) : (
          leftIcon && (
            <span className="flex shrink-0 items-center">{leftIcon}</span>
          )
        )}
        {children && <span>{children}</span>}
        {!isSpinning && rightIcon && (
          <span className="flex shrink-0 items-center">{rightIcon}</span>
        )}
      </button>
    );
  },
);
NeoButton.displayName = "NeoButton";

/* ─── NeoInput ──────────────────────────────────────────────────────────── */
export interface NeoInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
  className?: string;
}

export const NeoInput = forwardRef<HTMLInputElement, NeoInputProps>(
  ({ label, error, icon, className = "", id, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id || generatedId;
    const errorId = `${inputId}-error`;

    return (
      <div className="flex w-full flex-col gap-1.5 text-left">
        {label && (
          <label
            htmlFor={inputId}
            className="text-[13px] font-medium text-[var(--ink-500)]"
          >
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {icon && (
            <span
              className="pointer-events-none absolute left-3.5 flex items-center justify-center text-[var(--ink-500)]"
              aria-hidden="true"
            >
              {icon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            className={cn(
              "neo-input w-full py-2.5 text-[14px]",
              icon ? "pl-10" : "pl-4",
              "pr-4",
              className,
            )}
            {...props}
          />
        </div>
        {error && (
          <span
            id={errorId}
            role="alert"
            className="text-[13px] font-medium text-[var(--rose-500)]"
          >
            {error}
          </span>
        )}
      </div>
    );
  },
);
NeoInput.displayName = "NeoInput";

/* ─── NeoSelect ─────────────────────────────────────────────────────────── */
export interface NeoSelectOption {
  value: string | number;
  label: string;
}

export interface NeoSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options?: NeoSelectOption[];
  className?: string;
}

export function NeoSelect({
  label,
  options = [],
  className = "",
  id,
  ...props
}: NeoSelectProps) {
  const generatedId = React.useId();
  const selectId = id || generatedId;

  return (
    <div className="flex w-full flex-col gap-1.5 text-left">
      {label && (
        <label
          htmlFor={selectId}
          className="text-[13px] font-medium text-[var(--ink-500)]"
        >
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        <select
          id={selectId}
          className={cn(
            "neo-input w-full cursor-pointer appearance-none py-2.5 pl-4 pr-10 text-[14px]",
            className,
          )}
          {...props}
        >
          {options.map((o) => (
            <option
              key={o.value}
              value={o.value}
              className="bg-[var(--paper-50)] text-[var(--ink-900)]"
            >
              {o.label}
            </option>
          ))}
        </select>
        <Icon
          name="chevron-down"
          className="pointer-events-none absolute right-3.5 text-[var(--ink-500)]"
        />
      </div>
    </div>
  );
}

/* ─── NeoStatCard ───────────────────────────────────────────────────────── */
export interface NeoStatCardProps {
  icon?: React.ReactNode;
  value: React.ReactNode;
  label: React.ReactNode;
  change?: string | number;
  changeType?: "up" | "down" | "neutral";
  className?: string;
}

export function NeoStatCard({
  icon,
  value,
  label,
  change,
  changeType = "up",
  className = "",
}: NeoStatCardProps) {
  const changeTone =
    changeType === "up"
      ? "text-[var(--neo-success)]"
      : changeType === "down"
        ? "text-[var(--neo-danger)]"
        : "text-[var(--ink-500)]";

  return (
    <div className={cn("stat-card", className)}>
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1.5">
          <p className="stat-label">{label}</p>
          <p className="stat-value tabular-nums">{value}</p>
        </div>

        {/* Neutral relief; the DS keeps colour in the stroke, never behind it. */}
        {icon && <div className="stat-icon">{icon}</div>}
      </div>

      {change && (
        <div className="flex items-center gap-1.5">
          <span
            className={cn(
              "inline-flex items-center gap-1 text-[13px] font-semibold tabular-nums",
              changeTone,
            )}
          >
            {changeType === "up" ? (
              <Icon name="trend-up" className="h-3.5 w-3.5" />
            ) : changeType === "down" ? (
              <Icon name="trend-down" className="h-3.5 w-3.5" />
            ) : (
              <Icon name="minus" className="h-3.5 w-3.5" />
            )}
            {change}
          </span>
        </div>
      )}
    </div>
  );
}

/* ─── NeoBadge ──────────────────────────────────────────────────────────── */
export interface NeoBadgeProps {
  children: React.ReactNode;
  color?: "default" | "accent" | "success" | "warning" | "danger" | "info";
  showDot?: boolean;
  className?: string;
}

export function NeoBadge({
  children,
  color = "default",
  showDot = true,
  className = "",
}: NeoBadgeProps) {
  /* Flat tinted pills — the one place a flat fill carries meaning rather than
     decorating a surface. The dot inherits the text colour. */
  const colorStyles: Record<string, string> = {
    default: "bg-[var(--paper-200)] text-[var(--ink-700)]",
    accent: "badge-accent",
    success: "badge-success",
    warning: "badge-warning",
    danger: "badge-danger",
    info: "badge-info",
  };

  return (
    <span
      className={cn(
        "badge",
        colorStyles[color] || colorStyles.default,
        className,
      )}
    >
      {showDot && (
        <span
          className="h-1.5 w-1.5 shrink-0 rounded-full bg-current"
          aria-hidden="true"
        />
      )}
      <span>{children}</span>
    </span>
  );
}

/* ─── NeoToggle ─────────────────────────────────────────────────────────── */
export interface NeoToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: React.ReactNode;
  id?: string;
  disabled?: boolean;
  className?: string;
}

export function NeoToggle({
  checked,
  onChange,
  label,
  id,
  disabled = false,
  className = "",
}: NeoToggleProps) {
  const generatedId = React.useId();
  const toggleId = id || generatedId;

  return (
    <div className={cn("neo-toggle-wrapper", className)}>
      <button
        id={toggleId}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => !disabled && onChange(!checked)}
        onKeyDown={(e) => {
          if (!disabled && (e.key === " " || e.key === "Enter")) {
            e.preventDefault();
            onChange(!checked);
          }
        }}
        aria-label={typeof label === "string" ? label : undefined}
        className={cn("neo-toggle", checked && "active")}
      />
      {label && (
        <label
          htmlFor={toggleId}
          className={cn(
            "select-none text-[14px] text-[var(--ink-900)]",
            disabled ? "cursor-not-allowed opacity-45" : "cursor-pointer",
          )}
        >
          {label}
        </label>
      )}
    </div>
  );
}

/* ─── NeoModal ──────────────────────────────────────────────────────────── */
export interface NeoModalProps {
  open: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

export function NeoModal({
  open,
  onClose,
  title,
  children,
  footer,
  maxWidth = "md",
  className = "",
}: NeoModalProps) {
  if (!open) return null;

  const maxW = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg",
    xl: "max-w-xl",
  }[maxWidth];

  return (
    <div
      className="fixed inset-0 z-50 flex animate-fade-in items-center justify-center bg-[rgba(28,25,18,0.45)] p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className={cn(
          "neo-card relative flex w-full flex-col gap-4 p-6 [box-shadow:var(--neo-raised-lg)]",
          maxW,
          className,
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3">
          <h3 className="font-serif text-[19px] font-semibold text-[var(--ink-900)]">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--ink-700)] outline-none transition-colors hover:bg-[var(--paper-100)] hover:text-[var(--ink-900)] focus-visible:ring-2 focus-visible:ring-[var(--gold-500)]"
            aria-label="Close dialog"
          >
            <Icon name="close" className="h-4 w-4" />
          </button>
        </div>
        <div className="text-[15px] text-[var(--ink-900)]">{children}</div>
        {footer && (
          <div className="flex items-center justify-end gap-3 pt-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── NeoTable ──────────────────────────────────────────────────────────── */
export interface NeoTableColumn<T = Record<string, any>> {
  key: string;
  label: string;
  render?: (value: any, row: T) => React.ReactNode;
}

export interface NeoTableProps<T = Record<string, any>> {
  columns: NeoTableColumn<T>[];
  data: T[];
  emptyText?: string;
  className?: string;
}

export function NeoTable<T extends Record<string, any> = Record<string, any>>({
  columns = [],
  data = [],
  emptyText = "No records found",
  className = "",
}: NeoTableProps<T>) {
  return (
    <div className={cn("w-full overflow-x-auto", className)}>
      <table className="data-table text-left">
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key} scope="col" className="select-none">
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="py-8 text-center text-[14px] text-[var(--ink-500)]"
              >
                {emptyText}
              </td>
            </tr>
          ) : (
            data.map((row, i) => {
              const record = row as Record<string, any>;
              return (
                <tr
                  key={record.id || record._id || i}
                  className="transition-colors"
                >
                  {columns.map((c) => (
                    <td key={c.key} className="align-middle">
                      {c.render ? c.render(record[c.key], row) : record[c.key]}
                    </td>
                  ))}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}

/* ─── NeoTabs ───────────────────────────────────────────────────────────── */
export interface NeoTabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
}

export interface NeoTabsProps {
  tabs: NeoTabItem[];
  activeTab: string;
  onChange: (id: string) => void;
  className?: string;
}

export function NeoTabs({
  tabs,
  activeTab,
  onChange,
  className = "",
}: NeoTabsProps) {
  return (
    <div
      role="tablist"
      className={cn("flex items-center gap-2 overflow-x-auto", className)}
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            type="button"
            onClick={() => onChange(tab.id)}
            className={cn(
              "chip-toggle gap-2 whitespace-nowrap outline-none",
              "focus-visible:ring-2 focus-visible:ring-[var(--gold-500)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--neo-bg)]",
              isActive && "active",
            )}
          >
            {tab.icon && (
              <span className="icon" aria-hidden="true">
                {tab.icon}
              </span>
            )}
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
