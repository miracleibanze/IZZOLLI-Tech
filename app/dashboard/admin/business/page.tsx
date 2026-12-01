import { forbidden, unauthorized } from "next/navigation";
import { Suspense } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Card } from "@/components/ui/card";
import { getCurrentPrincipal } from "@/lib/auth/authorization";
import { connectToDatabase } from "@/lib/mongodb";
import { Business, BusinessRequest, Meeting, HiringRequest } from "@/models/operations";

export default function AdminBusinessPage() {
  return <Suspense fallback={<main className="min-h-screen bg-[#F8FAFC]" aria-busy="true" />}><AdminBusiness /></Suspense>;
}

async function AdminBusiness() {
  const principal = await getCurrentPrincipal();
  if (!principal) unauthorized();
  if (!principal.permissions.includes("businesses.manage")) forbidden();
  await connectToDatabase();
  const [businesses, requests, meetings, hiring] = await Promise.all([
    Business.find().sort({ createdAt: -1 }).lean(),
    BusinessRequest.find().sort({ createdAt: -1 }).lean(),
    Meeting.find().sort({ preferredStartAt: 1 }).lean(),
    HiringRequest.find().sort({ createdAt: -1 }).lean(),
  ]);
  return (
    <DashboardShell fullName={principal.fullName} title="Business administration" description="Review business profiles, service requests, meetings, and hiring requests.">
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-5"><h2 className="font-bold text-[#123B75]">Business profiles</h2>{businesses.length ? <div className="mt-3 space-y-2">{businesses.map((item) => <div key={String(item._id)} className="rounded-lg bg-[#F8FAFC] p-3"><p className="text-sm font-semibold">{item.businessName}</p><p className="text-xs text-[#64748B]">{item.status}</p></div>)}</div> : <p className="mt-3 text-sm text-[#64748B]">No business profiles.</p>}</Card>
        <Card className="p-5"><h2 className="font-bold text-[#123B75]">Service requests</h2>{requests.length ? <div className="mt-3 space-y-2">{requests.map((item) => <div key={String(item._id)} className="rounded-lg bg-[#F8FAFC] p-3"><p className="text-sm font-semibold">{String(item.type).replaceAll("_", " ")}</p><p className="text-xs text-[#64748B]">{item.status}</p></div>)}</div> : <p className="mt-3 text-sm text-[#64748B]">No service requests.</p>}</Card>
        <Card className="p-5"><h2 className="font-bold text-[#123B75]">Meetings</h2>{meetings.length ? <div className="mt-3 space-y-2">{meetings.map((item) => <div key={String(item._id)} className="rounded-lg bg-[#F8FAFC] p-3"><p className="text-sm font-semibold">{item.purpose}</p><p className="text-xs text-[#64748B]">{item.status} · {item.confirmedStartAt ? new Date(item.confirmedStartAt).toLocaleString() : new Date(item.preferredStartAt).toLocaleString()}</p></div>)}</div> : <p className="mt-3 text-sm text-[#64748B]">No meeting requests.</p>}</Card>
        <Card className="p-5"><h2 className="font-bold text-[#123B75]">Hiring requests</h2>{hiring.length ? <div className="mt-3 space-y-2">{hiring.map((item) => <div key={String(item._id)} className="rounded-lg bg-[#F8FAFC] p-3"><p className="text-sm font-semibold">{item.role}</p><p className="text-xs text-[#64748B]">{item.status} · {item.numberRequired} required</p></div>)}</div> : <p className="mt-3 text-sm text-[#64748B]">No hiring requests.</p>}</Card>
      </div>
    </DashboardShell>
  );
}
