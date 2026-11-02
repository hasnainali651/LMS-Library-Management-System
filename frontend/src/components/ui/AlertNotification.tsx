"use client";

import React from "react";
import toast, { Toast } from "react-hot-toast";
import { Icon } from "./Icon";

export interface ApiErrorInfo {
  statusCode?: number;
  statusText?: string;
  code?: string;
  reason: string;
  fix: string;
  details?: string;
}

/**
 * Maps standard HTTP error statuses, axios errors, or generic exceptions into
 * human-actionable reason + suggested fix pairs.
 */
export function parseApiError(error: unknown): ApiErrorInfo {
  if (typeof error === "string") {
    return {
      reason: error,
      fix: "Review your input and attempt the action again.",
    };
  }

  // Axios or HTTP response object
  const anyErr = error as any;
  const status = anyErr?.response?.status || anyErr?.status;
  const serverMsg =
    anyErr?.response?.data?.message ||
    anyErr?.response?.data?.error ||
    anyErr?.message;

  if (!navigator.onLine || anyErr?.code === "ERR_NETWORK") {
    return {
      statusCode: 0,
      statusText: "Offline",
      code: "NETWORK_DISCONNECTED",
      reason:
        "No active connection to the library server could be established.",
      fix: "Check your internet connection or Wi-Fi network and try again.",
      details: serverMsg,
    };
  }

  switch (status) {
    case 400:
      return {
        statusCode: 400,
        statusText: "Bad request",
        code: "INVALID_PARAMETERS",
        reason:
          serverMsg ||
          "The submitted data was malformed or failed validation rules.",
        fix: "Double check the entered fields for formatting errors and resubmit.",
      };
    case 401:
      return {
        statusCode: 401,
        statusText: "Unauthorized",
        code: "SESSION_EXPIRED",
        reason: "Your login credentials have expired or are missing.",
        fix: "Log in again to refresh your session credentials and continue.",
      };
    case 403:
      return {
        statusCode: 403,
        statusText: "Forbidden",
        code: "ACCESS_DENIED",
        reason:
          serverMsg ||
          "Your current account role lacks permission for this action.",
        fix: "Contact your library administrator if you require elevated privileges.",
      };
    case 404:
      return {
        statusCode: 404,
        statusText: "Not found",
        code: "RESOURCE_MISSING",
        reason:
          serverMsg ||
          "The requested catalog item or record could not be found.",
        fix: "Verify the identifier or search the catalog to find current records.",
      };
    case 409:
      return {
        statusCode: 409,
        statusText: "Conflict",
        code: "RESOURCE_CONFLICT",
        reason:
          serverMsg ||
          "This record has already been modified or already exists.",
        fix: "Refresh the page to retrieve the latest state before attempting again.",
      };
    case 422:
      return {
        statusCode: 422,
        statusText: "Unprocessable",
        code: "VALIDATION_FAILED",
        reason:
          serverMsg ||
          "One or more required fields did not satisfy validation rules.",
        fix: "Inspect the highlighted form fields and supply valid values.",
      };
    case 429:
      return {
        statusCode: 429,
        statusText: "Rate limited",
        code: "TOKEN_BUCKET_EXHAUSTED",
        reason:
          "Too many requests were sent in a short window. System protection active.",
        fix: "Please pause for 5 to 10 seconds while your token bucket replenishes.",
      };
    case 500:
    case 502:
    case 504:
      return {
        statusCode: status,
        statusText: "Server error",
        code: "SERVICE_UNAVAILABLE",
        reason:
          "The library backend encountered an unexpected error processing this request.",
        fix: "Our engineering logs have captured this event. Please retry in a few moments.",
        details: serverMsg,
      };
    case 503:
      return {
        statusCode: 503,
        statusText: "Maintenance",
        code: "TEMPORARILY_UNAVAILABLE",
        reason:
          "The library database or rate limiting service is momentarily under load.",
        fix: "Background retries are paused; please wait 10 seconds before refreshing.",
        details: serverMsg,
      };
    default:
      return {
        statusCode: status,
        statusText: "Error",
        code: "UNKNOWN_FAILURE",
        reason:
          serverMsg ||
          "An unexpected error occurred while completing this operation.",
        fix: "Verify your connection and retry. Contact support if the problem persists.",
      };
  }
}

/**
 * The toast wrapper is stripped back to nothing: the alert inside owns the
 * surface, so the two never stack shadows or nest two rounded panels.
 */
const TOAST_WRAPPER_STYLE: React.CSSProperties = {
  width: "100%",
  maxWidth: "28rem",
  background: "transparent",
  backgroundImage: "none",
  padding: 0,
  border: "none",
  borderRadius: 0,
  boxShadow: "none",
  backdropFilter: "none",
  WebkitBackdropFilter: "none",
};

/* The shared shell — a raised panel with no border, per the DS. */
const ALERT_SHELL =
  "neo-card pointer-events-auto w-full max-w-md p-4 text-[var(--ink-900)] [box-shadow:var(--neo-raised-lg)] transition-[opacity,transform] duration-200";

/* A small round dismiss control. Written by hand rather than with a `.btn`
   recipe — those carry padding and a 40px min-height that would stretch this
   28px target. */
const DISMISS_BTN =
  "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[var(--ink-500)] transition-colors hover:text-[var(--ink-900)] hover:[box-shadow:var(--neo-flat)]";

export interface ApiErrorAlertProps {
  t?: Toast;
  error: unknown;
  title?: string;
  onRetry?: () => void;
  onDismiss?: () => void;
  className?: string;
}

export const ApiErrorAlert: React.FC<ApiErrorAlertProps> = ({
  t,
  error,
  title,
  onRetry,
  onDismiss,
  className = "",
}) => {
  const info = parseApiError(error);
  const handleDismiss = () => {
    if (t) toast.dismiss(t.id);
    onDismiss?.();
  };

  return (
    <div
      role="alert"
      aria-live="assertive"
      className={`${ALERT_SHELL} ${
        t
          ? t.visible
            ? "translate-y-0 scale-100 opacity-100"
            : "-translate-y-1 scale-[0.98] opacity-0"
          : ""
      } ${className}`}
    >
      <div className="flex items-start gap-3">
        {/* Colour lives in the stroke only — never a tinted background behind
            the icon. */}
        <span className="icon-chip h-10 w-10 text-[var(--rose-500)]">
          <Icon name="warning" />
        </span>

        {/* Content Section */}
        <div className="min-w-0 flex-1">
          <span className="badge badge-danger">
            {info.statusCode
              ? `${info.statusCode} ${info.statusText}`
              : "Action error"}
          </span>

          <h4 className="mt-1.5 font-serif text-[15px] font-semibold text-[var(--ink-900)]">
            {title || "Request could not be completed"}
          </h4>

          {/* Reason */}
          <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--ink-700)]">
            <span className="font-semibold text-[var(--ink-900)]">
              Reason:{" "}
            </span>
            {info.reason}
          </p>

          {/* Actionable Fix — an inset well; separation comes from the shadow,
              not a hairline. */}
          <div className="neo-inset-well-sm mt-2 flex items-start gap-1.5 px-2.5 py-2 text-[13px] text-[var(--ink-700)]">
            <Icon
              name="info"
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--rose-500)]"
            />
            <p>
              <span className="font-semibold text-[var(--ink-900)]">
                Suggested fix:{" "}
              </span>
              {info.fix}
            </p>
          </div>

          {/* Action buttons */}
          <div className="mt-3 flex items-center gap-2">
            {onRetry && (
              <button
                type="button"
                onClick={() => {
                  if (t) toast.dismiss(t.id);
                  onRetry();
                }}
                className="btn px-3 py-1.5 text-[13px] text-[var(--rose-500)]"
              >
                <Icon name="refresh" className="h-3.5 w-3.5" />
                Retry action
              </button>
            )}
            <button
              type="button"
              onClick={handleDismiss}
              className="btn-ghost px-3 py-1.5 text-[13px]"
            >
              Dismiss
            </button>
          </div>
        </div>

        {/* Top Dismiss Button */}
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss alert"
          className={DISMISS_BTN}
        >
          <Icon name="close" className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export interface SuccessAlertProps {
  t?: Toast;
  title: string;
  message?: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
  onDismiss?: () => void;
  className?: string;
}

export const SuccessAlert: React.FC<SuccessAlertProps> = ({
  t,
  title,
  message,
  actionLabel,
  actionHref,
  onAction,
  onDismiss,
  className = "",
}) => {
  const handleDismiss = () => {
    if (t) toast.dismiss(t.id);
    onDismiss?.();
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className={`${ALERT_SHELL} ${
        t
          ? t.visible
            ? "translate-y-0 scale-100 opacity-100"
            : "-translate-y-1 scale-[0.98] opacity-0"
          : ""
      } ${className}`}
    >
      <div className="flex items-start gap-3">
        <span className="icon-chip h-10 w-10 text-[var(--forest-500)]">
          <Icon name="check-circle" />
        </span>

        {/* Content */}
        <div className="min-w-0 flex-1">
          <span className="badge badge-success">Completed</span>

          <h4 className="mt-1.5 font-serif text-[15px] font-semibold text-[var(--ink-900)]">
            {title}
          </h4>

          {message && (
            <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink-700)]">
              {message}
            </p>
          )}

          {/* Action link or button */}
          {actionLabel && (
            <div className="mt-3">
              {actionHref ? (
                <a
                  href={actionHref}
                  onClick={handleDismiss}
                  className="btn-primary px-3 py-1.5 text-[13px]"
                >
                  <span>{actionLabel}</span>
                  <Icon name="external-link" className="h-3.5 w-3.5" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    handleDismiss();
                    onAction?.();
                  }}
                  className="btn-primary px-3 py-1.5 text-[13px]"
                >
                  <span>{actionLabel}</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Dismiss Button */}
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss notification"
          className={DISMISS_BTN}
        >
          <Icon name="close" className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

/* ─── Global Helper Functions for Toast Triggers ─── */

export function showApiErrorToast(
  error: unknown,
  options?: {
    title?: string;
    onRetry?: () => void;
    duration?: number;
    id?: string;
  },
) {
  return toast.custom(
    (t) => (
      <ApiErrorAlert
        t={t}
        error={error}
        title={options?.title}
        onRetry={options?.onRetry}
      />
    ),
    {
      id: options?.id,
      duration: options?.duration ?? 6000,
      position: "top-right",
      style: TOAST_WRAPPER_STYLE,
    },
  );
}

export function showSuccessToast(
  title: string,
  options?: {
    message?: string;
    actionLabel?: string;
    actionHref?: string;
    onAction?: () => void;
    duration?: number;
    id?: string;
  },
) {
  return toast.custom(
    (t) => (
      <SuccessAlert
        t={t}
        title={title}
        message={options?.message}
        actionLabel={options?.actionLabel}
        actionHref={options?.actionHref}
        onAction={options?.onAction}
      />
    ),
    {
      id: options?.id,
      duration: options?.duration ?? 4500,
      position: "top-right",
      style: TOAST_WRAPPER_STYLE,
    },
  );
}
