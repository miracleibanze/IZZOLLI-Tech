"use client";

import { useState } from "react";

export function EventSupportForm() {
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [requirements, setRequirements] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function submit() {
    setError("");
    setSuccess("");
    const response = await fetch("/api/events/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        organizerDetails: { contactName, email },
        eventRequirements: { description: requirements },
      }),
    });
    const payload = await response.json();
    if (!response.ok) setError(payload.error?.message ?? "Unable to submit the request.");
    else setSuccess("Event support request submitted.");
  }

  return (
    <div className="mt-5 max-w-2xl rounded-2xl border border-[#E2E8F0] bg-white p-6">
      <h2 className="font-bold text-[#123B75]">Request event workforce support</h2>
      {error ? <p role="alert" className="mt-3 text-sm text-red-700">{error}</p> : null}
      {success ? <p role="status" className="mt-3 text-sm text-[#155EEF]">{success}</p> : null}
      <label className="mt-4 block text-xs font-semibold text-[#475569]">Organizer name<input value={contactName} onChange={(event) => setContactName(event.target.value)} className="mt-1 min-h-11 w-full rounded-lg border border-[#CBD5E1] px-3" /></label>
      <label className="mt-3 block text-xs font-semibold text-[#475569]">Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1 min-h-11 w-full rounded-lg border border-[#CBD5E1] px-3" /></label>
      <label className="mt-3 block text-xs font-semibold text-[#475569]">Workforce requirements<textarea value={requirements} onChange={(event) => setRequirements(event.target.value)} rows={4} className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2" /></label>
      <button type="button" disabled={!contactName.trim() || !email.trim() || !requirements.trim()} onClick={submit} className="mt-4 min-h-11 rounded-lg bg-[#155EEF] px-5 text-sm font-semibold text-white disabled:opacity-50">Submit request</button>
    </div>
  );
}
