import { forbidden, unauthorized } from "next/navigation";
import { Suspense } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Card } from "@/components/ui/card";
import { getCurrentPrincipal } from "@/lib/auth/authorization";
import { connectToDatabase } from "@/lib/mongodb";
import { Event, EventRequest, VolunteerApplication, EventWorkerAssignment, EventTask } from "@/models/operations";

export default function AdminEventsPage() {
  return <Suspense fallback={<main className="min-h-screen bg-[#F8FAFC]" aria-busy="true" />}><AdminEvents /></Suspense>;
}

async function AdminEvents() {
  const principal = await getCurrentPrincipal();
  if (!principal) unauthorized();
  if (!principal.permissions.includes("events.manage")) forbidden();
  await connectToDatabase();
  const [events, requests, volunteers, workers, tasks] = await Promise.all([
    Event.find().sort({ date: 1 }).lean(),
    EventRequest.find().sort({ createdAt: -1 }).lean(),
    VolunteerApplication.find().sort({ createdAt: -1 }).lean(),
    EventWorkerAssignment.find().sort({ createdAt: -1 }).lean(),
    EventTask.find().sort({ dueAt: 1 }).lean(),
  ]);
  return (
    <DashboardShell fullName={principal.fullName} title="Events administration" description="Manage events, support requests, volunteers, workers, and tasks.">
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-5"><h2 className="font-bold text-[#123B75]">Events</h2>{events.length ? <div className="mt-3 space-y-2">{events.map((item) => <div key={String(item._id)} className="rounded-lg bg-[#F8FAFC] p-3"><p className="text-sm font-semibold">{item.name}</p><p className="text-xs text-[#64748B]">{item.status} · {item.location}</p></div>)}</div> : <p className="mt-3 text-sm text-[#64748B]">No events.</p>}</Card>
        <Card className="p-5"><h2 className="font-bold text-[#123B75]">Support requests</h2>{requests.length ? <div className="mt-3 space-y-2">{requests.map((item) => <div key={String(item._id)} className="rounded-lg bg-[#F8FAFC] p-3"><p className="text-sm font-semibold">{item.status}</p></div>)}</div> : <p className="mt-3 text-sm text-[#64748B]">No support requests.</p>}</Card>
        <Card className="p-5"><h2 className="font-bold text-[#123B75]">Volunteer applications</h2>{volunteers.length ? <div className="mt-3 space-y-2">{volunteers.map((item) => <div key={String(item._id)} className="rounded-lg bg-[#F8FAFC] p-3"><p className="text-sm font-semibold">{String((item.applicantDetails as { fullName?: string })?.fullName || "Applicant")}</p><p className="text-xs text-[#64748B]">{item.status}</p></div>)}</div> : <p className="mt-3 text-sm text-[#64748B]">No volunteer applications.</p>}</Card>
        <Card className="p-5"><h2 className="font-bold text-[#123B75]">Workers and tasks</h2><p className="mt-3 text-sm text-[#64748B]">{workers.length} worker assignments · {tasks.length} tasks</p></Card>
      </div>
    </DashboardShell>
  );
}
