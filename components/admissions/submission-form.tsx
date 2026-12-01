"use client";

import { useEffect, useState } from "react";

type Field = {
  id: string;
  type: string;
  label: string;
  description?: string;
  placeholder?: string;
  required?: boolean;
  options?: string[];
};

type Form = {
  _id: string;
  name: string;
  purpose: string;
  version: number;
  fields: Field[];
};

export function AdmissionsSubmissionForm({ applicationId }: { applicationId: string }) {
  const [forms, setForms] = useState<Form[]>([]);
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [selectedForm, setSelectedForm] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/admissions/forms", { cache: "no-store" })
      .then((response) => response.json())
      .then((payload) => {
        const items = (payload.data?.items ?? []) as Array<Form & { _id: unknown }>;
        setForms(items.map((item) => ({ ...item, _id: String(item._id) })));
      })
      .catch(() => setError("Unable to load published forms."));
  }, []);

  async function save(submit: boolean) {
    if (!selectedForm) {
      setError("Select a form.");
      return;
    }
    setSubmitting(true);
    setError("");
    setSuccess("");
    try {
      const response = await fetch(`/api/admissions/submissions?applicationId=${applicationId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ formId: selectedForm, answers, submit }),
      });
      const payload = await response.json();
      if (!response.ok) {
        setError(payload.error?.message ?? "Unable to save the form.");
        return;
      }
      setSuccess(submit ? "Form submitted successfully." : "Draft saved.");
    } catch {
      setError("Unable to reach the server.");
    } finally {
      setSubmitting(false);
    }
  }

  const form = forms.find((item) => item._id === selectedForm);
  return (
    <div className="space-y-5">
      {error ? <p role="alert" className="rounded-xl bg-[#FFF7ED] p-3 text-sm text-[#9A4D00]">{error}</p> : null}
      {success ? <p role="status" className="rounded-xl bg-[#EFF6FF] p-3 text-sm text-[#123B75]">{success}</p> : null}
      <label className="block text-sm font-semibold text-[#334155]">
        Published form
        <select value={selectedForm} onChange={(event) => setSelectedForm(event.target.value)} className="mt-2 min-h-12 w-full rounded-xl border border-[#CBD5E1] bg-white px-4">
          <option value="">Select a form</option>
          {forms.map((item) => <option key={item._id} value={item._id}>{item.name} · Version {item.version}</option>)}
        </select>
      </label>
      {form ? (
        <>
          <p className="text-sm text-[#64748B]">{form.purpose}</p>
          {form.fields.map((field) => (
            <label key={field.id} className="block text-sm font-semibold text-[#334155]">
              {field.label}{field.required ? " *" : ""}
              {field.description ? <span className="mt-1 block text-xs font-normal text-[#64748B]">{field.description}</span> : null}
              {["SHORT_TEXT", "EMAIL", "PHONE", "URL", "DATE", "NUMBER"].includes(field.type) ? (
                <input
                  type={field.type === "EMAIL" ? "email" : field.type === "PHONE" ? "tel" : field.type === "URL" ? "url" : field.type === "DATE" ? "date" : field.type === "NUMBER" ? "number" : "text"}
                  required={field.required}
                  placeholder={field.placeholder}
                  value={typeof answers[field.id] === "string" || typeof answers[field.id] === "number" ? String(answers[field.id] as string | number) : ""}
                  onChange={(event) => setAnswers((current) => ({ ...current, [field.id]: field.type === "NUMBER" ? (event.target.value === "" ? "" : Number(event.target.value)) : event.target.value }))}
                  className="mt-2 min-h-12 w-full rounded-xl border border-[#CBD5E1] bg-white px-4"
                />
              ) : field.type === "LONG_TEXT" ? (
                <textarea required={field.required} placeholder={field.placeholder} value={typeof answers[field.id] === "string" ? (answers[field.id] as string) : ""} onChange={(event) => setAnswers((current) => ({ ...current, [field.id]: event.target.value }))} className="mt-2 min-h-28 w-full rounded-xl border border-[#CBD5E1] bg-white px-4 py-3" />
              ) : field.type === "SELECT" || field.type === "RADIO" ? (
                <select value={typeof answers[field.id] === "string" ? (answers[field.id] as string) : ""} onChange={(event) => setAnswers((current) => ({ ...current, [field.id]: event.target.value }))} className="mt-2 min-h-12 w-full rounded-xl border border-[#CBD5E1] bg-white px-4">
                  <option value="">Select an option</option>{(field.options ?? []).map((option) => <option key={option} value={option}>{option}</option>)}
                </select>
              ) : field.type === "YES_NO" ? (
                <select value={typeof answers[field.id] === "boolean" ? String(answers[field.id]) : ""} onChange={(event) => setAnswers((current) => ({ ...current, [field.id]: event.target.value === "true" }))} className="mt-2 min-h-12 w-full rounded-xl border border-[#CBD5E1] bg-white px-4"><option value="">Select</option><option value="true">Yes</option><option value="false">No</option></select>
              ) : null}
            </label>
          ))}
          <div className="flex flex-col gap-3 border-t border-[#E2E8F0] pt-5 sm:flex-row sm:justify-end">
            <button type="button" disabled={submitting} onClick={() => save(false)} className="min-h-11 rounded-xl border border-[#CBD5E1] px-5 text-sm font-semibold text-[#475569] disabled:opacity-50">Save draft</button>
            <button type="button" disabled={submitting} onClick={() => save(true)} className="min-h-11 rounded-xl bg-[#155EEF] px-5 text-sm font-semibold text-white disabled:opacity-50">{submitting ? "Saving..." : "Submit form"}</button>
          </div>
        </>
      ) : null}
    </div>
  );
}
