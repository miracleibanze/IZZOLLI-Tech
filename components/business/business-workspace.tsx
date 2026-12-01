"use client";

import { useEffect, useState } from "react";

export function BusinessWorkspace() {
  const [profile, setProfile] = useState({ businessName: "", email: "", phone: "", category: "", country: "", location: "", website: "", description: "" });
  const [requestType, setRequestType] = useState("PROFESSIONAL_SERVICE");
  const [requestDescription, setRequestDescription] = useState("");
  const [meetingPurpose, setMeetingPurpose] = useState("");
  const [meetingTime, setMeetingTime] = useState("");
  const [meetingFormat, setMeetingFormat] = useState("ONLINE");
  const [hiringRole, setHiringRole] = useState("");
  const [hiringDescription, setHiringDescription] = useState("");
  const [hiringCount, setHiringCount] = useState("1");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetch("/api/business/profile", { cache: "no-store" }).then((response) => response.json()).then((payload) => {
      if (payload.data?.business) setProfile((current) => ({ ...current, ...payload.data.business }));
    }).catch(() => setError("Unable to load the business profile."));
  }, []);

  async function saveProfile() {
    setError("");
    setSuccess("");
    const response = await fetch("/api/business/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile),
    });
    const payload = await response.json();
    if (!response.ok) setError(payload.error?.message ?? "Unable to save the profile.");
    else setSuccess("Business profile saved.");
  }

  async function submitRequest() {
    setError("");
    setSuccess("");
    const response = await fetch("/api/business/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: requestType, details: { description: requestDescription } }),
    });
    const payload = await response.json();
    if (!response.ok) setError(payload.error?.message ?? "Unable to submit the request.");
    else {
      setSuccess("Service request submitted.");
      setRequestDescription("");
    }
  }

  async function submitMeeting() {
    setError("");
    setSuccess("");
    const response = await fetch("/api/business/meetings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ purpose: meetingPurpose, preferredStartAt: meetingTime, format: meetingFormat }),
    });
    const payload = await response.json();
    if (!response.ok) setError(payload.error?.message ?? "Unable to request the meeting.");
    else {
      setSuccess("Meeting request submitted.");
      setMeetingPurpose("");
      setMeetingTime("");
    }
  }

  async function submitHiring() {
    setError("");
    setSuccess("");
    const response = await fetch("/api/business/hiring", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: hiringRole, description: hiringDescription, numberRequired: Number(hiringCount) }),
    });
    const payload = await response.json();
    if (!response.ok) setError(payload.error?.message ?? "Unable to submit the hiring request.");
    else {
      setSuccess("Hiring request submitted.");
      setHiringRole("");
      setHiringDescription("");
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
        <h2 className="font-bold text-[#123B75]">Business profile</h2>
        {error ? <p role="alert" className="mt-3 text-sm text-red-700">{error}</p> : null}
        {success ? <p role="status" className="mt-3 text-sm text-[#155EEF]">{success}</p> : null}
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {([
            ["businessName", "Business name"],
            ["email", "Business email"],
            ["phone", "Phone"],
            ["category", "Category"],
            ["country", "Country"],
            ["location", "Location"],
            ["website", "Website"],
          ] as const).map(([key, label]) => (
            <label key={key} className="text-xs font-semibold text-[#475569]">{label}<input value={profile[key] ?? ""} onChange={(event) => setProfile((current) => ({ ...current, [key]: event.target.value }))} className="mt-1 min-h-11 w-full rounded-lg border border-[#CBD5E1] px-3" /></label>
          ))}
        </div>
        <label className="mt-3 block text-xs font-semibold text-[#475569]">Description<textarea value={profile.description} onChange={(event) => setProfile((current) => ({ ...current, description: event.target.value }))} rows={3} className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2" /></label>
        <button type="button" onClick={saveProfile} className="mt-4 min-h-11 rounded-lg bg-[#155EEF] px-5 text-sm font-semibold text-white">Save profile</button>
      </div>
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
        <h2 className="font-bold text-[#123B75]">Service request</h2>
        <label className="mt-4 block text-xs font-semibold text-[#475569]">Service type<select value={requestType} onChange={(event) => setRequestType(event.target.value)} className="mt-1 min-h-11 w-full rounded-lg border border-[#CBD5E1] px-3"><option value="PROFESSIONAL_SERVICE">Professional service</option><option value="TECHNOLOGY_SERVICE">Technology service</option><option value="OTHER">Other</option></select></label>
        <label className="mt-3 block text-xs font-semibold text-[#475569]">Describe the request<textarea value={requestDescription} onChange={(event) => setRequestDescription(event.target.value)} rows={5} className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2" /></label>
        <button type="button" disabled={!requestDescription.trim()} onClick={submitRequest} className="mt-4 min-h-11 rounded-lg bg-[#155EEF] px-5 text-sm font-semibold text-white disabled:opacity-50">Submit request</button>
      </div>
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
        <h2 className="font-bold text-[#123B75]">Meeting request</h2>
        <label className="mt-4 block text-xs font-semibold text-[#475569]">Purpose<input value={meetingPurpose} onChange={(event) => setMeetingPurpose(event.target.value)} className="mt-1 min-h-11 w-full rounded-lg border border-[#CBD5E1] px-3" /></label>
        <label className="mt-3 block text-xs font-semibold text-[#475569]">Preferred date and time<input type="datetime-local" value={meetingTime} onChange={(event) => setMeetingTime(event.target.value)} className="mt-1 min-h-11 w-full rounded-lg border border-[#CBD5E1] px-3" /></label>
        <label className="mt-3 block text-xs font-semibold text-[#475569]">Format<select value={meetingFormat} onChange={(event) => setMeetingFormat(event.target.value)} className="mt-1 min-h-11 w-full rounded-lg border border-[#CBD5E1] px-3"><option value="ONLINE">Online</option><option value="PHYSICAL">Physical</option></select></label>
        <button type="button" disabled={!meetingPurpose.trim() || !meetingTime} onClick={submitMeeting} className="mt-4 min-h-11 rounded-lg bg-[#155EEF] px-5 text-sm font-semibold text-white disabled:opacity-50">Request meeting</button>
      </div>
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
        <h2 className="font-bold text-[#123B75]">Hiring request</h2>
        <label className="mt-4 block text-xs font-semibold text-[#475569]">Role<input value={hiringRole} onChange={(event) => setHiringRole(event.target.value)} className="mt-1 min-h-11 w-full rounded-lg border border-[#CBD5E1] px-3" /></label>
        <label className="mt-3 block text-xs font-semibold text-[#475569]">Description<textarea value={hiringDescription} onChange={(event) => setHiringDescription(event.target.value)} rows={4} className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2" /></label>
        <label className="mt-3 block text-xs font-semibold text-[#475569]">Number required<input type="number" min={1} value={hiringCount} onChange={(event) => setHiringCount(event.target.value)} className="mt-1 min-h-11 w-full rounded-lg border border-[#CBD5E1] px-3" /></label>
        <button type="button" disabled={!hiringRole.trim() || !hiringDescription.trim()} onClick={submitHiring} className="mt-4 min-h-11 rounded-lg bg-[#155EEF] px-5 text-sm font-semibold text-white disabled:opacity-50">Submit hiring request</button>
      </div>
    </div>
  );
}
