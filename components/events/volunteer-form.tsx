"use client";

import { useState } from "react";

export function VolunteerForm({ eventId }: { eventId: string }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [skills, setSkills] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function submit() {
    setError("");
    setSuccess("");
    const response = await fetch(`/api/events/${eventId}/volunteers`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName,
        email,
        phone,
        skills: skills.split(",").map((item) => item.trim()).filter(Boolean),
      }),
    });
    const payload = await response.json();
    if (!response.ok) setError(payload.error?.message ?? "Unable to submit your application.");
    else setSuccess("Volunteer application submitted.");
  }

  return (
    <div className="mt-4 border-t border-[#E2E8F0] pt-4">
      {error ? <p role="alert" className="text-sm text-red-700">{error}</p> : null}
      {success ? <p role="status" className="text-sm text-[#155EEF]">{success}</p> : null}
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <input value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Full name" className="min-h-10 rounded-lg border border-[#CBD5E1] px-3 text-sm" />
        <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email" className="min-h-10 rounded-lg border border-[#CBD5E1] px-3 text-sm" />
        <input type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="Phone" className="min-h-10 rounded-lg border border-[#CBD5E1] px-3 text-sm" />
        <input value={skills} onChange={(event) => setSkills(event.target.value)} placeholder="Skills, comma separated" className="min-h-10 rounded-lg border border-[#CBD5E1] px-3 text-sm" />
      </div>
      <button type="button" disabled={!fullName.trim() || !email.trim()} onClick={submit} className="mt-3 min-h-10 rounded-lg bg-[#155EEF] px-4 text-xs font-semibold text-white disabled:opacity-50">Apply as volunteer</button>
    </div>
  );
}
