"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { loginSchema } from "@/lib/auth/validation";
import type { z } from "zod";

type LoginValues = z.infer<typeof loginSchema>;

export function LoginForm() {
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const submit = handleSubmit(async (values) => {
    setServerError("");
    setSubmitting(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const payload = (await response.json()) as {
        success: boolean;
        data?: { redirectTo: string; user: { mustChangePassword: boolean } };
        error?: { message: string };
      };
      if (!response.ok || !payload.success || !payload.data) {
        setServerError(payload.error?.message ?? "Unable to sign in.");
        return;
      }
      window.location.assign(
        payload.data.user.mustChangePassword
          ? "/account/change-password"
          : payload.data.redirectTo,
      );
    } catch {
      setServerError("Unable to reach the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  });

  return (
    <form onSubmit={submit} className="space-y-5">
      {serverError ? (
        <p role="alert" className="rounded-xl bg-[#FFF7ED] p-3 text-sm text-[#9A4D00]">
          {serverError}
        </p>
      ) : null}
      <label className="block">
        <span className="text-sm font-semibold text-[#334155]">Email address</span>
        <input
          {...register("email")}
          type="email"
          autoComplete="email"
          required
          className="mt-2 min-h-12 w-full rounded-xl border border-[#CBD5E1] bg-white px-4 text-[#0F172A] outline-none focus:border-[#155EEF] focus:ring-2 focus:ring-[#155EEF]/15"
        />
        {errors.email ? (
          <span className="mt-1 block text-sm text-red-700">{errors.email.message}</span>
        ) : null}
      </label>
      <label className="block">
        <span className="text-sm font-semibold text-[#334155]">Password</span>
        <input
          {...register("password")}
          type="password"
          autoComplete="current-password"
          required
          className="mt-2 min-h-12 w-full rounded-xl border border-[#CBD5E1] bg-white px-4 text-[#0F172A] outline-none focus:border-[#155EEF] focus:ring-2 focus:ring-[#155EEF]/15"
        />
        {errors.password ? (
          <span className="mt-1 block text-sm text-red-700">{errors.password.message}</span>
        ) : null}
      </label>
      <button
        type="submit"
        disabled={submitting}
        className="min-h-12 w-full rounded-xl bg-[#155EEF] px-5 font-semibold text-white hover:bg-[#123B75] disabled:opacity-60"
      >
        {submitting ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
