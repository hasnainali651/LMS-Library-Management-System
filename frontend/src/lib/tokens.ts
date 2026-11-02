export type BookStatus =
  | "available"
  | "issued"
  | "reserved"
  | "lost"
  | "damaged"
  | "retired";
export type UserRole = "student" | "librarian" | "admin";
export type MembershipType = "student" | "faculty" | "staff" | "public";

/**
 * Semantic tones from the Athenaeum design system. Status colour is reserved for
 * state — it never carries hierarchy or decoration, and there is no dark theme.
 */
type SemanticTone =
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "accent"
  | "neutral";

interface ToneStyles {
  bg: string;
  text: string;
  border: string;
  badge: string;
  dot: string;
}

const TONES: Record<SemanticTone, ToneStyles> = {
  success: {
    bg: "bg-[var(--neo-success-surface)]",
    text: "text-[var(--neo-success)]",
    border: "border-[var(--neo-success-surface)]",
    badge:
      "bg-[var(--neo-success-surface)] text-[var(--neo-success)] border-[var(--neo-success-surface)]",
    dot: "bg-[var(--neo-success)]",
  },
  warning: {
    bg: "bg-[var(--neo-warning-surface)]",
    text: "text-[var(--neo-warning)]",
    border: "border-[var(--neo-warning-surface)]",
    badge:
      "bg-[var(--neo-warning-surface)] text-[var(--neo-warning)] border-[var(--neo-warning-surface)]",
    dot: "bg-[var(--neo-warning)]",
  },
  danger: {
    bg: "bg-[var(--neo-danger-surface)]",
    text: "text-[var(--neo-danger)]",
    border: "border-[var(--neo-danger-surface)]",
    badge:
      "bg-[var(--neo-danger-surface)] text-[var(--neo-danger)] border-[var(--neo-danger-surface)]",
    dot: "bg-[var(--neo-danger)]",
  },
  info: {
    bg: "bg-[var(--neo-info-surface)]",
    text: "text-[var(--neo-info)]",
    border: "border-[var(--neo-info-surface)]",
    badge:
      "bg-[var(--neo-info-surface)] text-[var(--neo-info)] border-[var(--neo-info-surface)]",
    dot: "bg-[var(--neo-info)]",
  },
  accent: {
    bg: "bg-[var(--neo-accent-surface)]",
    text: "text-[var(--gold-600)]",
    border: "border-[var(--neo-accent-surface)]",
    badge:
      "bg-[var(--neo-accent-surface)] text-[var(--gold-600)] border-[var(--neo-accent-surface)]",
    dot: "bg-[var(--gold-500)]",
  },
  neutral: {
    bg: "bg-[var(--paper-200)]",
    text: "text-[var(--ink-700)]",
    border: "border-[var(--paper-200)]",
    badge:
      "bg-[var(--paper-200)] text-[var(--ink-700)] border-[var(--paper-200)]",
    dot: "bg-[var(--ink-300)]",
  },
};

export const ROLE_LABELS: Record<UserRole, string> = {
  student: "Member",
  librarian: "Librarian",
  admin: "Administrator",
} as const;

export const STATUS_STYLES = {
  available: TONES.success,
  issued: TONES.info,
  reserved: TONES.warning,
  lost: TONES.danger,
  damaged: TONES.warning,
  retired: TONES.neutral,
} satisfies Record<BookStatus, ToneStyles>;

export const MEMBERSHIP_STYLES = {
  student: TONES.info,
  faculty: TONES.accent,
  staff: TONES.warning,
  public: TONES.success,
} satisfies Record<MembershipType, ToneStyles>;
