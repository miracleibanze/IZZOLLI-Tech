"use client";

import { useState } from "react";

export function JobApplicationForm({ jobId }: { jobId: string }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [documentUrl, setDocumentUrl] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function submit() {
    setError("");
    setSuccess("");
    const response = await fetch(`/api/careers/jobs/${jobId}/applications`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName, email, phone, publicDocumentUrl: documentUrl || undefined, coverLetter }),
    });
    const payload = await response.json();
    if (!response.ok) setError(payload.error?.message ?? "Unable to submit your application.");
    else setSuccess("Application submitted.");
  }

  return (
    <div className="mt-6 border-t border-[#E2E8F0] pt-5">
      <h2 className="font-bold text-[#123B75]">Apply for this role</h2>
      {error ? <p role="alert" className="mt-3 text-sm text-red-700">{error}</p> : null}
      {success ? <p role="status" className="mt-3 text-sm text-[#155EEF]">{success}</p> : null}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="text-xs font-semibold text-[#475569]">Full name<input value={fullName} onChange={(event) => setFullName(event.target.value)} className="mt-1 min-h-11 w-full rounded-lg border border-[#CBD5E1] px-3" /></label>
        <label className="text-xs font-semibold text-[#475569]">Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1 min-h-11 w-full rounded-lg border border-[#CBD5E1] px-3" /></label>
        <label className="text-xs font-semibold text-[#475569]">Phone<input type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} className="mt-1 min-h-11 w-full rounded-lg border border-[#CBD5E1] px-3" /></label>
        <label className="text-xs font-semibold text-[#475569]">Public CV/document link<input type="url" value={documentUrl} onChange={(event) => setDocumentUrl(event.target.value)} className="mt-1 min-h-11 w-full rounded-lg border border-[#CBD5E1] px-3" /></label>
      </div>
      <label className="mt-3 block text-xs font-semibold text-[#475569]">Cover letter<textarea value={coverLetter} onChange={(event) => setCoverLetter(event.target.value)} rows={5} className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2" /></label>
      <button type="button" disabled={!fullName.trim() || !email.trim()} onClick={submit} className="mt-4 min-h-11 rounded-lg bg-[#155EEF] px-5 text-sm font-semibold text-white disabled:opacity-50">Submit application</button>
    </div>
  );
}
