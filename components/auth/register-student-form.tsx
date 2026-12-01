"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useState } from "react";
import { useForm, type FieldPath } from "react-hook-form";
import { studentRegistrationSchema } from "@/lib/auth/validation";
import type { z } from "zod";

type StudentFormInput = z.input<typeof studentRegistrationSchema>;
type StudentValues = z.output<typeof studentRegistrationSchema>;

const STEPS = [
  "Account",
  "Personal",
  "Education",
  "Services",
  "Interests",
  "Invitation",
  "Review",
] as const;

const STEP_FIELDS: FieldPath<StudentFormInput>[][] = [
  ["fullName", "email", "phone", "password"],
  ["countryOfResidence"],
  [
    "education.level",
    "education.school",
    "education.graduationYear",
    "education.qualifications",
  ],
  ["memberships"],
  [
    "interests.preferredDestination",
    "interests.preferredField",
    "interests.trainingGoals",
  ],
  ["invitationCode"],
  ["acceptedPolicies"],
];

const fieldClass =
  "mt-2 min-h-12 w-full rounded-xl border border-[#CBD5E1] bg-white px-4 text-[#0F172A] outline-none focus:border-[#155EEF] focus:ring-2 focus:ring-[#155EEF]/15";

export function RegisterStudentForm() {
  const [step, setStep] = useState(0);
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    trigger,
    watch,
    formState: { errors },
  } = useForm<StudentFormInput, unknown, StudentValues>({
    resolver: zodResolver(studentRegistrationSchema),
    defaultValues: {
      accountType: "STUDENT",
      fullName: "",
      email: "",
      phone: "",
      countryOfResidence: "",
      password: "",
      memberships: ["ADMISSIONS"],
      education: {},
      interests: {},
      invitationCode: "",
      acceptedPolicies: false,
    },
    mode: "onTouched",
  });
  const memberships = watch("memberships");

  async function nextStep() {
    const isValid = await trigger(STEP_FIELDS[step]);
    if (isValid) {
      setServerError("");
      setStep((current) => Math.min(current + 1, STEPS.length - 1));
    }
  }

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
      window.location.assign("/dashboard/student");
    } catch {
      setServerError("Unable to reach the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  });

  return (
    <form onSubmit={submit} className="space-y-6">
      <ol
        className="grid grid-cols-7 gap-1"
        aria-label={`Registration progress: step ${step + 1} of ${STEPS.length}`}
      >
        {STEPS.map((title, index) => (
          <li key={title} className="text-center">
            <span
              className={`mx-auto flex size-8 items-center justify-center rounded-full text-xs font-bold ${
                index <= step
                  ? "bg-[#155EEF] text-white"
                  : "bg-[#E2E8F0] text-[#64748B]"
              }`}
            >
              {index + 1}
            </span>
            <span className="mt-1 hidden text-[10px] text-[#64748B] sm:block">
              {title}
            </span>
          </li>
        ))}
      </ol>

      {serverError ? (
        <p role="alert" className="rounded-xl bg-[#FFF7ED] p-3 text-sm text-[#9A4D00]">
          {serverError}
        </p>
      ) : null}

      {step === 0 ? (
        <div className="space-y-4">
          <FormField label="Full name" error={errors.fullName?.message}>
            <input {...register("fullName")} autoComplete="name" className={fieldClass} />
          </FormField>
          <FormField label="Email address" error={errors.email?.message}>
            <input
              {...register("email")}
              type="email"
              autoComplete="email"
              className={fieldClass}
            />
          </FormField>
          <FormField label="Phone number" error={errors.phone?.message}>
            <input {...register("phone")} type="tel" autoComplete="tel" className={fieldClass} />
          </FormField>
          <FormField
            label="Password"
            hint="Use at least 12 characters."
            error={errors.password?.message}
          >
            <input
              {...register("password")}
              type="password"
              autoComplete="new-password"
              className={fieldClass}
            />
          </FormField>
        </div>
      ) : null}

      {step === 1 ? (
        <div className="space-y-4">
          <p className="text-sm leading-6 text-[#64748B]">
            Add only the personal information needed to support your selected services.
          </p>
          <FormField label="Country of residence" error={errors.countryOfResidence?.message}>
            <input
              {...register("countryOfResidence")}
              autoComplete="country-name"
              className={fieldClass}
            />
          </FormField>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="space-y-4">
          <FormField label="Highest education level" error={errors.education?.level?.message}>
            <input {...register("education.level")} className={fieldClass} />
          </FormField>
          <FormField label="School or institution" error={errors.education?.school?.message}>
            <input {...register("education.school")} className={fieldClass} />
          </FormField>
          <FormField label="Graduation year" error={errors.education?.graduationYear?.message}>
            <input
              {...register("education.graduationYear", { valueAsNumber: true })}
              type="number"
              min={1900}
              max={2200}
              className={fieldClass}
            />
          </FormField>
          <FormField label="Qualifications or results" error={errors.education?.qualifications?.message}>
            <textarea
              {...register("education.qualifications")}
              rows={3}
              className={`${fieldClass} py-3`}
            />
          </FormField>
        </div>
      ) : null}

      {step === 3 ? (
        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold text-[#334155]">
            Which services are you interested in?
          </legend>
          {[
            ["ADMISSIONS", "University admissions assistance"],
            ["TRAINING", "Professional training"],
          ].map(([value, label]) => (
            <label
              key={value}
              className="flex items-center gap-3 rounded-xl border border-[#E2E8F0] p-4"
            >
              <input
                {...register("memberships")}
                type="checkbox"
                value={value}
                className="size-4 accent-[#155EEF]"
              />
              <span className="text-sm font-medium text-[#334155]">{label}</span>
            </label>
          ))}
          {errors.memberships ? (
            <p className="text-sm text-red-700">{errors.memberships.message}</p>
          ) : null}
        </fieldset>
      ) : null}

      {step === 4 ? (
        <div className="space-y-4">
          {memberships?.includes("ADMISSIONS") ? (
            <>
              <FormField
                label="Preferred study destination"
                error={errors.interests?.preferredDestination?.message}
              >
                <input {...register("interests.preferredDestination")} className={fieldClass} />
              </FormField>
              <FormField label="Field of study" error={errors.interests?.preferredField?.message}>
                <input {...register("interests.preferredField")} className={fieldClass} />
              </FormField>
            </>
          ) : null}
          {memberships?.includes("TRAINING") ? (
            <FormField
              label="Training interests or goals"
              error={errors.interests?.trainingGoals?.message}
            >
              <textarea
                {...register("interests.trainingGoals")}
                rows={4}
                className={`${fieldClass} py-3`}
              />
            </FormField>
          ) : null}
          <p className="text-xs leading-5 text-[#64748B]">
            You can leave these optional interests blank and update them later.
          </p>
        </div>
      ) : null}

      {step === 5 ? (
        <div>
          <FormField
            label="Student invitation code"
            hint="Student accounts require a valid code issued by an authorized IZZOLLI administrator."
            error={errors.invitationCode?.message}
          >
            <input
              {...register("invitationCode")}
              autoComplete="off"
              className={fieldClass}
            />
          </FormField>
        </div>
      ) : null}

      {step === 6 ? (
        <div className="space-y-4">
          <div className="rounded-xl bg-[#F8FAFC] p-4 text-sm leading-6 text-[#475569]">
            <p><strong>Name:</strong> {watch("fullName")}</p>
            <p><strong>Email:</strong> {watch("email")}</p>
            <p><strong>Services:</strong> {memberships?.join(", ")}</p>
          </div>
          <label className="flex items-start gap-3 text-sm leading-6 text-[#475569]">
            <input
              {...register("acceptedPolicies")}
              type="checkbox"
              className="mt-1 size-4 accent-[#155EEF]"
            />
            <span>
              I accept the applicable terms and privacy notice and confirm the details above
              are accurate.
            </span>
          </label>
          {errors.acceptedPolicies ? (
            <p className="text-sm text-red-700">{errors.acceptedPolicies.message}</p>
          ) : null}
        </div>
      ) : null}

      <div className="flex items-center justify-between border-t border-[#E2E8F0] pt-5">
        <button
          type="button"
          disabled={step === 0 || submitting}
          onClick={() => setStep((current) => Math.max(0, current - 1))}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold text-[#475569] hover:bg-[#F1F5F9] disabled:opacity-40"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back
        </button>
        {step < STEPS.length - 1 ? (
          <button
            type="button"
            onClick={nextStep}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#155EEF] px-5 text-sm font-semibold text-white hover:bg-[#123B75]"
          >
            Continue
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={submitting}
            className="min-h-11 rounded-xl bg-[#155EEF] px-5 text-sm font-semibold text-white hover:bg-[#123B75] disabled:opacity-60"
          >
            {submitting ? "Creating account..." : "Create account"}
          </button>
        )}
      </div>
    </form>
  );
}

function FormField({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-[#334155]">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-xs text-[#64748B]">{hint}</span> : null}
      {error ? <span className="mt-1 block text-sm text-red-700">{error}</span> : null}
    </label>
  );
}
