"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion } from "framer-motion";
import { Icon } from "@/components/ui/Icon";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useForgotPassword } from "@/hooks/useAuth";
import { useFormDraft } from "@/hooks/useFormDraft";

const forgotPasswordSchema = z.object({
  email: z
    .string()
    .min(1, "Email address is required")
    .email("Please enter a valid email address"),
});

type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordPage() {
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { mutate, isPending, cooldown, isCooldownActive } = useForgotPassword();

  const {
    register,
    handleSubmit,
    getValues,
    watch,
    reset,
    formState: { errors },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const { clearDraft } = useFormDraft({
    formId: "forgot-password",
    anonymous: true,
    label: "Recovery email",
    fields: ["email"],
    watch,
    reset,
    getValues,
  });

  const onSubmit = (data: ForgotPasswordFormData) => {
    setErrorMessage(null);
    mutate(
      { email: data.email },
      {
        onSuccess: () => {
          clearDraft();
          setSubmittedEmail(data.email);
        },
        onError: (err: any) => {
          const msg =
            err.response?.data?.message ||
            err.message ||
            "No account found with this email address.";
          setErrorMessage(msg);
        },
      },
    );
  };

  const handleResend = () => {
    const email = submittedEmail || getValues("email");
    if (email && !isCooldownActive) {
      mutate({ email }, { onSuccess: clearDraft });
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-1">
        <h2 className="font-serif text-[19px] font-bold tracking-tight text-[var(--ink-900)]">
          Reset Your Password
        </h2>
        <p className="text-[15px] text-[var(--ink-700)]">
          Enter your registered email address and we will dispatch recovery
          instructions
        </p>
      </div>

      {errorMessage && (
        <div className="p-3 rounded-[var(--radius-sm)] bg-[var(--rose-100)] text-xs text-[var(--rose-500)]">
          {errorMessage}
        </div>
      )}

      {submittedEmail ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.25 }}
          className="space-y-4 text-center py-2"
        >
          <div className="w-12 h-12 rounded-[var(--radius-md)] bg-[var(--forest-100)] text-[var(--forest-600)] mx-auto flex items-center justify-center">
            <Icon name="check-circle" className="w-6 h-6" />
          </div>

          <div className="space-y-1">
            <h3 className="font-serif text-[19px] font-bold text-[var(--ink-900)]">
              Recovery Instructions Dispatched
            </h3>
            <p className="text-xs text-[var(--ink-700)] leading-relaxed">
              If an account with{" "}
              <strong className="text-[var(--ink-900)] font-mono break-all">
                {submittedEmail}
              </strong>{" "}
              exists, we have sent a password reset link to it.
            </p>
          </div>

          <div className="neo-inset-well p-3.5 text-xs text-[var(--ink-700)] text-left space-y-2">
            <p>
              Please check your spam or junk folder if the message does not
              arrive within a few minutes.
            </p>
            {isCooldownActive ? (
              <p className="text-[var(--amber-600)] font-medium">
                You can request another link in <strong>{cooldown}s</strong>.
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-2 pt-1">
            <Button
              variant="secondary"
              size="md"
              disabled={isCooldownActive || isPending}
              onClick={handleResend}
              leftIcon={<Icon name="refresh" className="w-4 h-4" />}
            >
              {isCooldownActive
                ? `Resend Available in ${cooldown}s`
                : "Resend Reset Link"}
            </Button>

            <Link href="/login" className="w-full">
              <Button
                variant="ghost"
                size="sm"
                className="w-full"
                leftIcon={<Icon name="arrow-left" className="w-3.5 h-3.5" />}
              >
                Back to Sign In
              </Button>
            </Link>
          </div>
        </motion.div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Input
              label="Email Address"
              type="email"
              placeholder="ali.khan@nust.edu.pk"
              required
              leftIcon={
                <Icon name="mail" className="w-4 h-4 text-[var(--ink-500)]" />
              }
              error={errors.email?.message}
              {...register("email")}
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="md"
            isLoading={isPending}
            disabled={isCooldownActive}
            leftIcon={<Icon name="send" className="w-4 h-4" />}
            className="w-full mt-2"
          >
            {isCooldownActive
              ? `Wait ${cooldown}s to Resend`
              : "Send Reset Link"}
          </Button>

          <div className="text-center pt-3">
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-700)] hover:text-[var(--ink-900)] transition-colors"
            >
              <Icon name="arrow-left" className="w-3.5 h-3.5" />
              <span>Back to Sign In</span>
            </Link>
          </div>
        </form>
      )}
    </div>
  );
}
