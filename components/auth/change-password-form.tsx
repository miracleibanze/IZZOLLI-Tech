"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { changePasswordSchema } from "@/lib/auth/validation";
import type { z } from "zod";

type PasswordValues = z.infer<typeof changePasswordSchema>;

export function ChangePasswordForm() {
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "" },
  });

  const submit = handleSubmit(async (values) => {
    setServerError("");
    setSubmitting(true);
    try {
      const response = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const payload = (await response.json()) as {
        success: boolean;
        error?: { message: string };
        data?: { redirectTo: string };
      };
      if (!response.ok || !payload.success || !payload.data) {
        setServerError(payload.error?.message ?? "Unable to update your password.");
        return;
      }
      window.location.assign(payload.data.redirectTo);
    } catch {
      setServerError("Unable to reach the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  });

  const inputClass =
    "mt-2 min-h-12 w-full rounded-xl border border-[#CBD5E1] bg-white px-4 text-[#0F172A] outline-none focus:border-[#155EEF] focus:ring-2 focus:ring-[#155EEF]/15";

  return (
    <form onSubmit={submit} className="space-y-5">
      {serverError ? (
        <p role="alert" className="rounded-xl bg-[#FFF7ED] p-3 text-sm text-[#9A4D00]">
          {serverError}
        </p>
      ) : null}
      <label className="block">
        <span className="text-sm font-semibold text-[#334155]">Current password</span>
        <input
          {...register("currentPassword")}
          type="password"
          autoComplete="current-password"
          className={inputClass}
        />
        {errors.currentPassword ? (
          <span className="mt-1 block text-sm text-red-700">
            {errors.currentPassword.message}
          </span>
        ) : null}
      </label>
      <label className="block">
        <span className="text-sm font-semibold text-[#334155]">New password</span>
        <input
          {...register("newPassword")}
          type="password"
          autoComplete="new-password"
          className={inputClass}
        />
        <span className="mt-1 block text-xs text-[#64748B]">
          Use at least 12 characters. Other active sessions will be revoked.
        </span>
        {errors.newPassword ? (
          <span className="mt-1 block text-sm text-red-700">{errors.newPassword.message}</span>
        ) : null}
      </label>
      <button
        type="submit"
        disabled={submitting}
        className="min-h-12 w-full rounded-xl bg-[#155EEF] px-5 font-semibold text-white hover:bg-[#123B75] disabled:opacity-60"
      >
        {submitting ? "Updating..." : "Update password"}
      </button>
    </form>
  );
}
