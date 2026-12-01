"use client";

import { useEffect, useState } from "react";

type StaffUser = { id: string; fullName: string; email: string; roles: string[] };
type Submission = { id: string; status: string; formVersion: number };

export function AdminApplicationActions({
  applicationId,
  submissions,
}: {
  applicationId: string;
  submissions: Submission[];
}) {
  const [status, setStatus] = useState("UNDER_REVIEW");
  const [outcome, setOutcome] = useState("UNKNOWN");
  const [advisorId, setAdvisorId] = useState("");
  const [staff, setStaff] = useState<StaffUser[]>([]);
  const [note, setNote] = useState("");
  const [documentLabel, setDocumentLabel] = useState("");
  const [documentInstructions, setDocumentInstructions] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetch("/api/admin/users?accountType=STAFF&limit=100", { cache: "no-store" })
      .then((response) => response.json())
      .then((payload) => setStaff(payload.data?.items ?? []))
      .catch(() => setError("Unable to load staff users."));
  }, []);

  async function updateApplication() {
    setError("");
    setSuccess("");
    const response = await fetch(`/api/admin/admissions/applications/${applicationId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status,
        universityOutcome: outcome,
        assignedAdvisorId: advisorId || undefined,
        note,
      }),
    });
    const payload = await response.json();
    if (!response.ok) setError(payload.error?.message ?? "Unable to update the application.");
    else setSuccess("Application updated.");
  }

  async function requireDocument() {
    setError("");
    setSuccess("");
    const response = await fetch(`/api/admin/admissions/applications/${applicationId}/documents`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ label: documentLabel, instructions: documentInstructions }),
    });
    const payload = await response.json();
    if (!response.ok) setError(payload.error?.message ?? "Unable to add the document requirement.");
    else {
      setSuccess("Document requirement added.");
      setDocumentLabel("");
      setDocumentInstructions("");
    }
  }

  async function requestCorrection(submissionId: string) {
    setError("");
    setSuccess("");
    const response = await fetch(`/api/admissions/submissions/${submissionId}/correction`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ note: note || "Please review and correct the submitted form." }),
    });
    const payload = await response.json();
    if (!response.ok) setError(payload.error?.message ?? "Unable to request correction.");
    else setSuccess("Correction requested.");
  }

  return (
    <div className="space-y-5">
      {error ? <p role="alert" className="rounded-lg bg-[#FFF7ED] p-3 text-sm text-[#9A4D00]">{error}</p> : null}
      {success ? <p role="status" className="rounded-lg bg-[#EFF6FF] p-3 text-sm text-[#123B75]">{success}</p> : null}
      <label className="block text-sm font-semibold text-[#334155]">
        Assistance status
        <select value={status} onChange={(event) => setStatus(event.target.value)} className="mt-2 min-h-11 w-full rounded-lg border border-[#CBD5E1] px-3">
          {["REQUESTED", "UNDER_REVIEW", "INFORMATION_REQUIRED", "DOCUMENTS_REQUIRED", "READY_FOR_SUBMISSION", "SUBMITTED", "FOLLOW_UP", "COMPLETED", "WITHDRAWN"].map((value) => <option key={value} value={value}>{value.replaceAll("_", " ")}</option>)}
        </select>
      </label>
      <label className="block text-sm font-semibold text-[#334155]">
        University outcome
        <select value={outcome} onChange={(event) => setOutcome(event.target.value)} className="mt-2 min-h-11 w-full rounded-lg border border-[#CBD5E1] px-3">
          {["UNKNOWN", "UNDER_REVIEW", "INTERVIEW", "OFFER", "CONDITIONAL_OFFER", "REJECTED"].map((value) => <option key={value} value={value}>{value.replaceAll("_", " ")}</option>)}
        </select>
      </label>
      <label className="block text-sm font-semibold text-[#334155]">
        Assigned advisor
        <select value={advisorId} onChange={(event) => setAdvisorId(event.target.value)} className="mt-2 min-h-11 w-full rounded-lg border border-[#CBD5E1] px-3">
          <option value="">Keep unassigned</option>
          {staff.filter((user) => user.roles.some((role) => role === "ADMISSIONS_ADVISOR" || role === "ADMISSIONS_ADMIN" || role === "SUPER_ADMIN")).map((user) => <option key={user.id} value={user.id}>{user.fullName}</option>)}
        </select>
      </label>
      <label className="block text-sm font-semibold text-[#334155]">
        Status or correction note
        <textarea value={note} onChange={(event) => setNote(event.target.value)} rows={3} className="mt-2 w-full rounded-lg border border-[#CBD5E1] px-3 py-2" />
      </label>
      <button type="button" onClick={updateApplication} className="min-h-11 w-full rounded-lg bg-[#155EEF] px-4 text-sm font-semibold text-white">Update application</button>
      <div className="border-t border-[#E2E8F0] pt-5">
        <h3 className="font-semibold text-[#123B75]">Document requirement</h3>
        <input value={documentLabel} onChange={(event) => setDocumentLabel(event.target.value)} placeholder="Document label" className="mt-3 min-h-11 w-full rounded-lg border border-[#CBD5E1] px-3" />
        <textarea value={documentInstructions} onChange={(event) => setDocumentInstructions(event.target.value)} placeholder="Instructions" rows={2} className="mt-3 w-full rounded-lg border border-[#CBD5E1] px-3 py-2" />
        <button type="button" onClick={requireDocument} className="mt-3 min-h-10 rounded-lg border border-[#CBD5E1] px-4 text-sm font-semibold text-[#155EEF]">Add requirement</button>
      </div>
      {submissions.length ? (
        <div className="border-t border-[#E2E8F0] pt-5">
          <h3 className="font-semibold text-[#123B75]">Submitted forms</h3>
          <div className="mt-3 space-y-2">
            {submissions.map((submission) => <div key={submission.id} className="rounded-lg bg-[#F8FAFC] p-3"><p className="text-sm font-semibold">Version {submission.formVersion}</p><p className="text-xs text-[#64748B]">{submission.status}</p>{submission.status === "SUBMITTED" ? <button type="button" onClick={() => requestCorrection(submission.id)} className="mt-2 text-xs font-semibold text-[#155EEF]">Request correction</button> : null}</div>)}
          </div>
        </div>
      ) : null}
    </div>
  );
}
