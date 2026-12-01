"use client";

import { useEffect, useState } from "react";

type FormItem = {
  _id: string;
  name: string;
  purpose: string;
  status: string;
  version: number;
  fields: Array<{ id: string; label: string }>;
};

export function AdmissionsFormManager() {
  const [items, setItems] = useState<FormItem[]>([]);
  const [name, setName] = useState("");
  const [purpose, setPurpose] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function load() {
    const response = await fetch("/api/admin/admissions/forms", { cache: "no-store" });
    const payload = await response.json();
    if (!response.ok) {
      setError(payload.error?.message ?? "Unable to load forms.");
      return;
    }
    setItems((payload.data?.items ?? []).map((item: FormItem & { _id: unknown }) => ({ ...item, _id: String(item._id) })));
  }

  useEffect(() => {
    load();
  }, []);

  async function createDraft() {
    setError("");
    setSuccess("");
    const response = await fetch("/api/admin/admissions/forms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        purpose,
        scope: "ADMISSIONS",
        status: "DRAFT",
        fields: [
          { id: "full_name", type: "SHORT_TEXT", label: "Full name", required: true, order: 0, validationRules: { minLength: 2, maxLength: 140 } },
          { id: "email", type: "EMAIL", label: "Email address", required: true, order: 1 },
          { id: "preferred_country", type: "SHORT_TEXT", label: "Preferred study destination", required: false, order: 2, validationRules: { maxLength: 120 } },
          { id: "additional_information", type: "LONG_TEXT", label: "Additional information", required: false, order: 3, validationRules: { maxLength: 3000 } },
        ],
      }),
    });
    const payload = await response.json();
    if (!response.ok) setError(payload.error?.message ?? "Unable to create the form.");
    else {
      setSuccess("Draft form created.");
      setName("");
      setPurpose("");
      await load();
    }
  }

  async function publish(formId: string) {
    setError("");
    setSuccess("");
    const response = await fetch(`/api/admin/admissions/forms/${formId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "PUBLISHED" }),
    });
    const payload = await response.json();
    if (!response.ok) setError(payload.error?.message ?? "Unable to publish the form.");
    else {
      setSuccess("Form published. The published definition is immutable.");
      await load();
    }
  }

  return (
    <div className="space-y-6">
      {error ? <p role="alert" className="rounded-lg bg-[#FFF7ED] p-3 text-sm text-[#9A4D00]">{error}</p> : null}
      {success ? <p role="status" className="rounded-lg bg-[#EFF6FF] p-3 text-sm text-[#123B75]">{success}</p> : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-semibold text-[#334155]">Form name<input value={name} onChange={(event) => setName(event.target.value)} className="mt-2 min-h-11 w-full rounded-lg border border-[#CBD5E1] px-3" /></label>
        <label className="text-sm font-semibold text-[#334155]">Purpose<input value={purpose} onChange={(event) => setPurpose(event.target.value)} className="mt-2 min-h-11 w-full rounded-lg border border-[#CBD5E1] px-3" /></label>
      </div>
      <button type="button" disabled={!name.trim() || !purpose.trim()} onClick={createDraft} className="min-h-11 rounded-lg bg-[#155EEF] px-5 text-sm font-semibold text-white disabled:opacity-50">Create draft form</button>
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item._id} className="rounded-xl border border-[#E2E8F0] p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div><p className="font-semibold text-[#123B75]">{item.name}</p><p className="mt-1 text-xs text-[#64748B]">Version {item.version} · {item.status} · {item.fields.length} fields</p></div>
              {item.status === "DRAFT" ? <button type="button" onClick={() => publish(item._id)} className="min-h-10 rounded-lg border border-[#CBD5E1] px-4 text-sm font-semibold text-[#155EEF]">Publish</button> : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
