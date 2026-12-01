"use client";

import { useEffect, useState } from "react";

type Course = { _id: string; title: string; slug: string; status: string };

export function CourseAdmin() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [summary, setSummary] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function load() {
    const response = await fetch("/api/admin/courses", { cache: "no-store" });
    const payload = await response.json();
    if (response.ok) setCourses((payload.data.items ?? []).map((item: Course & { _id: unknown }) => ({ ...item, _id: String(item._id) })));
  }

  useEffect(() => { load(); }, []);

  async function createCourse() {
    setError(""); setSuccess("");
    const response = await fetch("/api/admin/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, slug, summary, description, status: "DRAFT" }),
    });
    const payload = await response.json();
    if (!response.ok) setError(payload.error?.message ?? "Unable to create course.");
    else {
      setSuccess("Course created.");
      setTitle(""); setSlug(""); setSummary(""); setDescription("");
      await load();
    }
  }

  return (
    <div className="space-y-6">
      {error ? <p role="alert" className="rounded-lg bg-[#FFF7ED] p-3 text-sm text-[#9A4D00]">{error}</p> : null}
      {success ? <p role="status" className="rounded-lg bg-[#EFF6FF] p-3 text-sm text-[#123B75]">{success}</p> : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-semibold text-[#334155]">Title<input value={title} onChange={(event) => setTitle(event.target.value)} className="mt-2 min-h-11 w-full rounded-lg border border-[#CBD5E1] px-3" /></label>
        <label className="text-sm font-semibold text-[#334155]">Slug<input value={slug} onChange={(event) => setSlug(event.target.value)} className="mt-2 min-h-11 w-full rounded-lg border border-[#CBD5E1] px-3" /></label>
      </div>
      <label className="block text-sm font-semibold text-[#334155]">Summary<textarea value={summary} onChange={(event) => setSummary(event.target.value)} rows={2} className="mt-2 w-full rounded-lg border border-[#CBD5E1] px-3 py-2" /></label>
      <label className="block text-sm font-semibold text-[#334155]">Description<textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={4} className="mt-2 w-full rounded-lg border border-[#CBD5E1] px-3 py-2" /></label>
      <button type="button" disabled={!title || !slug || !summary || !description} onClick={createCourse} className="min-h-11 rounded-lg bg-[#155EEF] px-5 text-sm font-semibold text-white disabled:opacity-50">Create course</button>
      <div className="space-y-3">
        {courses.map((course) => <div key={course._id} className="rounded-xl border border-[#E2E8F0] p-4"><p className="font-semibold text-[#123B75]">{course.title}</p><p className="mt-1 text-xs text-[#64748B]">{course.slug} · {course.status}</p></div>)}
      </div>
    </div>
  );
}
