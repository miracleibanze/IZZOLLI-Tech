"use client";

import { useState } from "react";

export function AdmissionsApplicationRequest({
  universityId,
  programs,
}: {
  universityId: string;
  programs: Array<{ id: string; name: string; studyLevel: string }>;
}) {
  const [programId, setProgramId] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function requestAssistance() {
    setError("");
    setSubmitting(true);
    try {
      const response = await fetch("/api/admissions/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ universityId, programId, notes }),
      });
      const payload = await response.json();
      if (!response.ok) {
        setError(payload.error?.message ?? "Unable to request admissions assistance.");
        return;
      }
      window.location.assign(`/dashboard/student/admissions/${payload.data.application._id}`);
    } catch {
      setError("Unable to reach the server.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-2xl">
      <h2 className="font-bold text-[#123B75]">Request admissions assistance</h2>
      {error ? <p role="alert" className="mt-3 rounded-lg bg-[#FFF7ED] p-3 text-sm text-[#9A4D00]">{error}</p> : null}
      <label className="mt-4 block text-sm font-semibold text-[#334155]">
        Program
        <select value={programId} onChange={(event) => setProgramId(event.target.value)} className="mt-2 min-h-12 w-full rounded-xl border border-[#CBD5E1] px-4">
          <option value="">Select a program</option>
          {programs.map((program) => <option key={program.id} value={program.id}>{program.name} · {program.studyLevel.toLowerCase()}</option>)}
        </select>
      </label>
      <label className="mt-4 block text-sm font-semibold text-[#334155]">
        Notes for your advisor
        <textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={3} className="mt-2 w-full rounded-xl border border-[#CBD5E1] px-4 py-3" />
      </label>
      <button type="button" disabled={!programId || submitting} onClick={requestAssistance} className="mt-4 min-h-11 rounded-xl bg-[#155EEF] px-5 text-sm font-semibold text-white disabled:opacity-50">
        {submitting ? "Submitting..." : "Request assistance"}
      </button>
    </div>
  );
}
