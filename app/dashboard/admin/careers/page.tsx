import { forbidden, unauthorized } from "next/navigation";
import { Suspense } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Card } from "@/components/ui/card";
import { getCurrentPrincipal } from "@/lib/auth/authorization";
import { connectToDatabase } from "@/lib/mongodb";
import { Job, JobApplication, Interview } from "@/models/operations";

export default function AdminCareersPage() {
  return <Suspense fallback={<main className="min-h-screen bg-[#F8FAFC]" aria-busy="true" />}><AdminCareers /></Suspense>;
}

async function AdminCareers() {
  const principal = await getCurrentPrincipal();
  if (!principal) unauthorized();
  if (!principal.permissions.includes("jobApplications.review") && !principal.permissions.includes("jobs.manage")) forbidden();
  await connectToDatabase();
  const [jobs, applications, interviews] = await Promise.all([
    Job.find().sort({ createdAt: -1 }).lean(),
    JobApplication.find().populate("jobId", "title").sort({ createdAt: -1 }).lean(),
    Interview.find().populate("applicationId").sort({ scheduledAt: 1 }).lean(),
  ]);
  return (
    <DashboardShell fullName={principal.fullName} title="Careers administration" description="Manage jobs, applications, reviews, and interviews.">
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-5"><h2 className="font-bold text-[#123B75]">Jobs</h2>{jobs.length ? <div className="mt-3 space-y-2">{jobs.map((item) => <div key={String(item._id)} className="rounded-lg bg-[#F8FAFC] p-3"><p className="text-sm font-semibold">{item.title}</p><p className="text-xs text-[#64748B]">{item.status}</p></div>)}</div> : <p className="mt-3 text-sm text-[#64748B]">No jobs.</p>}</Card>
        <Card className="p-5"><h2 className="font-bold text-[#123B75]">Applications</h2>{applications.length ? <div className="mt-3 space-y-2">{applications.map((item) => { const details = item.applicantDetails as { fullName?: string; email?: string }; return <div key={String(item._id)} className="rounded-lg bg-[#F8FAFC] p-3"><p className="text-sm font-semibold">{details.fullName || "Applicant"}</p>        <p className="text-xs text-[#64748B]">{details.email} · {item.status}</p></div>; })}</div> : <p className="mt-3 text-sm text-[#64748B]">No applications.</p>}</Card>
        <Card className="p-5"><h2 className="font-bold text-[#123B75]">Interviews</h2>{interviews.length ? <div className="mt-3 space-y-2">{interviews.map((item) => <div key={String(item._id)} className="rounded-lg bg-[#F8FAFC] p-3"><p className="text-sm font-semibold">{item.status}</p><p className="text-xs text-[#64748B]">{new Date(item.scheduledAt).toLocaleString()} · {item.format}</p></div>)}</div> : <p className="mt-3 text-sm text-[#64748B]">No interviews.</p>}</Card>
      </div>
    </DashboardShell>
  );
}
