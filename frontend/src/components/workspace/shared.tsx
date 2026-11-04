"use client";

import React, { useId, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Button } from "@/components/ui/Button";

export type PageData<T> = {
  docs: T[];
  totalDocs: number;
  totalPages: number;
  page: number;
};
export function list<T>(data: PageData<T> | T[] | undefined): T[] {
  return Array.isArray(data) ? data : (data?.docs ?? []);
}
export function useWorkspaceQuery<T>(
  key: string,
  path: string,
  params: Record<string, unknown> = {},
  enabled = true,
) {
  const userId = useAuthStore((state) => state.user?._id);
  return useQuery<T>({
    queryKey: ["workspace", userId, key, params],
    queryFn: async ({ signal }) =>
      (await api.get(path, { params, signal })).data.data,
    enabled: !!userId && enabled,
    staleTime: 20_000,
    refetchOnWindowFocus: false,
  });
}
export function useWorkspaceRefresh() {
  const client = useQueryClient();
  return () => client.invalidateQueries({ queryKey: ["workspace"] });
}
export function useViewState() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const set = (values: Record<string, string | number | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(values)) {
      if (value === null || value === "") next.delete(key);
      else next.set(key, String(value));
    }
    router.replace(`${pathname}${next.size ? `?${next}` : ""}`, {
      scroll: false,
    });
  };
  return { params, set, page: Math.max(1, Number(params.get("page")) || 1) };
}
export function message(error: unknown): string {
  const value = error as {
    response?: { data?: { message?: string } };
    message?: string;
  };
  return (
    value?.response?.data?.message ||
    value?.message ||
    "The request could not be completed. Please try again."
  );
}
export const number = (value: number | undefined) =>
  value == null ? "—" : new Intl.NumberFormat("en").format(value);
export const money = (value: number | undefined) =>
  value == null
    ? "—"
    : new Intl.NumberFormat("en-PK", {
        style: "currency",
        currency: "PKR",
        maximumFractionDigits: 2,
      }).format(value);
export function date(value?: string | null, time = false) {
  if (!value || Number.isNaN(new Date(value).getTime())) return "—";
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(time ? { hour: "numeric", minute: "2-digit" } : {}),
  }).format(new Date(value));
}
export const author = (authors?: string[] | string) =>
  Array.isArray(authors)
    ? authors.join(", ")
    : authors || "Author not recorded";

export function PageHeader({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description?: React.ReactNode;
  action?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <header className="ws-page-header">
      <div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action && <div className="ws-header-actions">{action}</div>}
      {children}
    </header>
  );
}
export function Panel({
  title,
  description,
  action,
  children,
  className = "",
  id,
}: {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={`ws-panel ${className}`}>
      {(title || action) && (
        <div className="ws-panel-heading">
          <div>
            {title && <h2>{title}</h2>}
            {description && <p>{description}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
export function ActionLink({
  href,
  children,
  icon,
  primary = false,
}: {
  href: string;
  children: React.ReactNode;
  icon?: IconName;
  primary?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`ws-action ${primary ? "ws-action-primary" : ""}`}
    >
      {icon && <Icon name={icon} />}
      {children}
    </Link>
  );
}
export function TextLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link className="ws-text-link" href={href}>
      {children}
      <Icon name="arrow-right" />
    </Link>
  );
}
export function MetricStrip({
  items,
}: {
  items: {
    label: string;
    value: React.ReactNode;
    note?: string;
    href?: string;
  }[];
}) {
  return (
    <div className="ws-metric-strip">
      {items.map((item) => {
        const content = (
          <>
            <span className="ws-metric-label">{item.label}</span>
            <strong>{item.value}</strong>
            {item.note && <small>{item.note}</small>}
            {item.href && <Icon name="arrow-up-right" />}
          </>
        );
        return item.href ? (
          <Link href={item.href} className="ws-metric" key={item.label}>
            {content}
          </Link>
        ) : (
          <div className="ws-metric" key={item.label}>
            {content}
          </div>
        );
      })}
    </div>
  );
}
export function Status({ value, label }: { value?: string; label?: string }) {
  const raw = value || "unknown";
  const tone = [
    "available",
    "returned",
    "paid",
    "collected",
    "completed",
    "shelved",
    "active",
    "approved",
  ].includes(raw)
    ? "success"
    : ["overdue", "lost", "failed", "suspended", "cancelled"].includes(raw)
      ? "danger"
      : [
            "reserved",
            "ready",
            "ordered",
            "partial",
            "partially_received",
          ].includes(raw)
        ? "info"
        : [
              "pending",
              "processing",
              "requested",
              "damaged",
              "in_repair",
              "received",
              "due_soon",
            ].includes(raw)
          ? "warning"
          : raw === "issued"
            ? "accent"
            : "neutral";
  return (
    <span className={`ws-status ws-status-${tone}`}>
      <span aria-hidden="true" />
      {label || raw.replaceAll("_", " ")}
    </span>
  );
}
export function Field({
  label,
  hint,
  children,
  ...props
}: {
  label: string;
  hint?: string;
  children?: React.ReactNode;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div className="ws-field">
      <label htmlFor={props.id || id}>
        {label}
        {props.required && <span aria-hidden="true"> *</span>}
      </label>
      {children || (
        <input
          id={id}
          {...props}
          aria-describedby={hint ? `${id}-hint` : undefined}
        />
      )}
      {hint && <small id={`${id}-hint`}>{hint}</small>}
    </div>
  );
}
export function SelectField({
  label,
  options,
  ...props
}: {
  label: string;
  options: { value: string; label: string }[];
} & React.SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  return (
    <div className="ws-field">
      <label htmlFor={id}>{label}</label>
      <select id={id} {...props}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
export function SearchField({
  value,
  onSearch,
  placeholder = "Search…",
  label = "Search records",
  maxLength,
}: {
  value: string;
  onSearch: (value: string) => void;
  placeholder?: string;
  label?: string;
  maxLength?: number;
}) {
  const [draft, setDraft] = useState(value);
  return (
    <form
      className="ws-search"
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(draft.trim());
      }}
    >
      <Icon name="search" />
      <input
        aria-label={label}
        name="search"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        maxLength={maxLength}
      />
      <button type="submit" aria-label="Run search">
        <Icon name="arrow-right" />
      </button>
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            setDraft("");
            onSearch("");
          }}
        >
          <Icon name="close" />
        </button>
      )}
    </form>
  );
}
export function ViewTabs({
  value,
  onChange,
  items,
  label = "Choose view",
}: {
  value: string;
  onChange: (value: string) => void;
  items: { value: string; label: string; count?: number }[];
  label?: string;
}) {
  return (
    <div className="ws-tabs" role="group" aria-label={label}>
      {items.map((item) => (
        <button
          type="button"
          key={item.value}
          aria-pressed={value === item.value}
          onClick={() => onChange(item.value)}
        >
          {item.label}
          {item.count != null && <span>{number(item.count)}</span>}
        </button>
      ))}
    </div>
  );
}
export function Pagination({
  page,
  pages,
  total,
  onChange,
  size = 20,
}: {
  page: number;
  pages: number;
  total: number;
  onChange: (page: number) => void;
  size?: number;
}) {
  return (
    <div className="ws-pagination">
      <span>
        {total
          ? `${number((page - 1) * size + 1)}–${number(Math.min(page * size, total))} of ${number(total)}`
          : "0 records"}
      </span>
      <div>
        <button
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        >
          <Icon name="chevron-left" />
        </button>
        <span>
          Page {page} of {Math.max(1, pages)}
        </span>
        <button
          aria-label="Next page"
          disabled={page >= pages}
          onClick={() => onChange(page + 1)}
        >
          <Icon name="chevron-right" />
        </button>
      </div>
    </div>
  );
}
export function Empty({
  title,
  children,
  action,
  icon = "inbox",
}: {
  title: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
  icon?: IconName;
}) {
  return (
    <div className="ws-empty">
      <Icon name={icon} />
      <h3>{title}</h3>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}
export function QueryState({
  query,
  children,
  empty,
  hasData,
}: {
  query: {
    isPending: boolean;
    isError: boolean;
    error: unknown;
    refetch: () => unknown;
  };
  children: React.ReactNode;
  empty?: React.ReactNode;
  hasData?: boolean;
}) {
  if (query.isPending)
    return (
      <div className="ws-loading" role="status">
        <span />
        <span />
        <span />
        <p>Loading library records…</p>
      </div>
    );
  if (query.isError)
    return (
      <div className="ws-error" role="alert">
        <Icon name="warning" />
        <div>
          <strong>Unable to load this view</strong>
          <p>{message(query.error)}</p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => query.refetch()}>
          Try again
        </Button>
      </div>
    );
  if (hasData === false && empty) return empty;
  return <>{children}</>;
}
export function InlineError({ error }: { error: string | null }) {
  return error ? (
    <p className="ws-form-error" role="alert">
      <Icon name="warning" />
      {error}
    </p>
  ) : null;
}
export function DetailHeader({
  title,
  subtitle,
  onClose,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
}) {
  return (
    <div className="ws-detail-header">
      <div>
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
      <button
        type="button"
        className="ws-icon-button"
        onClick={onClose}
        aria-label="Close record details"
      >
        <Icon name="close" />
      </button>
    </div>
  );
}
export function RecordIdentity({
  title,
  subtitle,
  cover,
}: {
  title: string;
  subtitle?: string;
  cover?: string;
}) {
  return (
    <span className="ws-record-identity">
      {cover ? (
        <Image src={cover} alt="" width={36} height={48} unoptimized className="ws-book-cover-image" />
      ) : (
        <span className="ws-book-placeholder">
          <Icon name="book" />
        </span>
      )}
      <span>
        <strong>{title}</strong>
        {subtitle && <small>{subtitle}</small>}
      </span>
    </span>
  );
}
export function downloadCSV(
  name: string,
  columns: string[],
  records: (string | number | null | undefined)[][],
) {
  const escape = (value: string | number | null | undefined) => {
    let text = String(value ?? "");
    if (/^[=+@\-\t\r]/.test(text)) text = `'${text}`;
    return `"${text.replaceAll('"', '""')}"`;
  };
  const url = URL.createObjectURL(
    new Blob(
      [
        "\uFEFF" +
          [columns, ...records]
            .map((row) => row.map(escape).join(","))
            .join("\r\n"),
      ],
      { type: "text/csv;charset=utf-8" },
    ),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}
