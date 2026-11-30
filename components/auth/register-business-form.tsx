"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { businessRegistrationSchema } from "@/lib/auth/validation";
import type { z } from "zod";

type BusinessValues = z.infer<typeof businessRegistrationSchema>;

export function RegisterBusinessForm() {
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BusinessValues>({
    resolver: zodResolver(businessRegistrationSchema),
    defaultValues: {
      accountType: "BUSINESS",
      fullName: "",
      email: "",
      phone: "",
      password: "",
      acceptedPolicies: false,
    },
  });

  const submit = handleSubmit(async (values) => {
    setServerError("");
    setSubmitting(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const payload = (await response.json()) as {
        success: boolean;
        error?: { message: string };
      };
      if (!response.ok || !payload.success) {
        setServerError(payload.error?.message ?? "Unable to create your account.");
        return;
      }
      window.location.assign("/dashboard/business");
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
        <span className="text-sm font-semibold text-[#334155]">Contact person</span>
        <input {...register("fullName")} autoComplete="name" className={inputClass} />
        {errors.fullName ? (
          <span className="mt-1 block text-sm text-red-700">{errors.fullName.message}</span>
        ) : null}
      </label>
      <label className="block">
        <span className="text-sm font-semibold text-[#334155]">Business email</span>
        <input
          {...register("email")}
          type="email"
          autoComplete="email"
          className={inputClass}
        />
        {errors.email ? (
          <span className="mt-1 block text-sm text-red-700">{errors.email.message}</span>
        ) : null}
      </label>
      <label className="block">
        <span className="text-sm font-semibold text-[#334155]">Phone number</span>
        <input {...register("phone")} type="tel" autoComplete="tel" className={inputClass} />
      </label>
      <label className="block">
        <span className="text-sm font-semibold text-[#334155]">Password</span>
        <input
          {...register("password")}
          type="password"
          autoComplete="new-password"
          className={inputClass}
        />
        {errors.password ? (
          <span className="mt-1 block text-sm text-red-700">{errors.password.message}</span>
        ) : null}
      </label>
      <label className="flex items-start gap-3 text-sm leading-6 text-[#475569]">
        <input
          {...register("acceptedPolicies")}
          type="checkbox"
          className="mt-1 size-4 accent-[#155EEF]"
        />
        <span>I accept the applicable terms and privacy notice.</span>
      </label>
      {errors.acceptedPolicies ? (
        <p className="text-sm text-red-700">{errors.acceptedPolicies.message}</p>
      ) : null}
      <button
        type="submit"
        disabled={submitting}
        className="min-h-12 w-full rounded-xl bg-[#155EEF] px-5 font-semibold text-white hover:bg-[#123B75] disabled:opacity-60"
      >
        {submitting ? "Creating account..." : "Create business account"}
      </button>
    </form>
  );
}
