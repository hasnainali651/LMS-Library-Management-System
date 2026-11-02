"use client";

import React, { useMemo } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "./Icon";

export interface PasswordStrengthProps {
  password?: string;
  className?: string;
  showRules?: boolean;
}

export interface RuleCheck {
  id: string;
  label: string;
  valid: boolean;
}

export function checkPasswordRules(password: string = ""): {
  rules: RuleCheck[];
  score: number;
  strength: "None" | "Weak" | "Medium" | "Strong";
} {
  const rules: RuleCheck[] = [
    {
      id: "min8",
      label: "At least 8 characters",
      valid: password.length >= 8,
    },
    {
      id: "uppercase",
      label: "At least 1 uppercase letter",
      valid: /[A-Z]/.test(password),
    },
    {
      id: "number",
      label: "At least 1 number",
      valid: /[0-9]/.test(password),
    },
    {
      id: "special",
      label: "At least 1 special character (@$!%*?&#^_-)",
      valid: /[@$!%*?&#^_\-]/.test(password),
    },
  ];

  const score = rules.filter((r) => r.valid).length;

  let strength: "None" | "Weak" | "Medium" | "Strong" = "None";
  if (!password) {
    strength = "None";
  } else if (score <= 1) {
    strength = "Weak";
  } else if (score <= 3) {
    strength = "Medium";
  } else {
    strength = "Strong";
  }

  return { rules, score, strength };
}

export const PasswordStrength: React.FC<PasswordStrengthProps> = ({
  password = "",
  className,
  showRules = true,
}) => {
  const { rules, score, strength } = useMemo(
    () => checkPasswordRules(password),
    [password],
  );

  /* The colour change is the feedback; it does not need an animation on top. */
  const segmentTone = (index: number) => {
    if (index >= score) return "bg-[var(--ink-100)]";
    if (score <= 1) return "bg-[var(--rose-500)]";
    if (score <= 3) return "bg-[var(--amber-500)]";
    return "bg-[var(--forest-500)]";
  };

  const labelTone = () => {
    if (strength === "Weak") return "text-[var(--rose-500)]";
    if (strength === "Medium") return "text-[var(--amber-600)]";
    if (strength === "Strong") return "text-[var(--forest-600)]";
    return "text-[var(--ink-500)]";
  };

  return (
    <div className={cn("w-full space-y-2.5 select-none", className)}>
      {/* Four recessed segments that fill as the rules are satisfied. */}
      <div className="flex items-center gap-1.5">
        {[0, 1, 2, 3].map((index) => (
          <div
            key={index}
            className="neo-inset-well-sm h-2 flex-1 overflow-hidden rounded-full p-0"
          >
            <div
              className={cn(
                "h-full w-full transition-colors duration-200",
                segmentTone(index),
              )}
            />
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between text-[11px] font-medium">
        <span className="text-[var(--ink-500)]">Password Strength:</span>
        <span className={cn("font-semibold", labelTone())} aria-live="polite">
          {strength === "None" ? "Required" : strength}
        </span>
      </div>

      {showRules && (
        <ul className="grid grid-cols-2 gap-1.5 pt-1">
          {rules.map((rule) => (
            <li
              key={rule.id}
              className={cn(
                "flex items-center gap-1.5 text-[11px] transition-colors",
                rule.valid
                  ? "font-medium text-[var(--forest-600)]"
                  : "text-[var(--ink-500)]",
              )}
            >
              <span
                className={cn(
                  "flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full transition-colors",
                  rule.valid
                    ? "bg-[var(--forest-100)] text-[var(--forest-600)]"
                    : "bg-[var(--paper-200)] text-[var(--ink-500)]",
                )}
              >
                <Icon
                  name={rule.valid ? "check" : "close"}
                  className="h-2.5 w-2.5"
                  strokeWidth={2.5}
                />
              </span>
              <span className="truncate">{rule.label}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
