import { forbidden, unauthorized } from "next/navigation";
import { Suspense } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Card } from "@/components/ui/card";
import { getCurrentPrincipal } from "@/lib/auth/authorization";
import { connectToDatabase } from "@/lib/mongodb";
import { AuditLog } from "@/models/audit-log";

export default function AdminAuditPage() {
  return <Suspense fallback={<main className="min-h-screen bg-[#F8FAFC]" aria-busy="true" />}><AdminAudit /></Suspense>;
}

async function AdminAudit() {
  const principal = await getCurrentPrincipal();
  if (!principal) unauthorized();
  if (!principal.permissions.includes("settings.manage")) forbidden();
  await connectToDatabase();
  const items = await AuditLog.find().populate("actorId", "fullName email").sort({ createdAt: -1 }).limit(100).lean();
  return (
    <DashboardShell fullName={principal.fullName} title="Audit log" description="Sensitive administrative actions are append-only and visible only to authorized super administrators.">
      <Card className="p-5">
        {items.length === 0 ? <p className="text-sm text-[#64748B]">No audit records.</p> : <div className="space-y-3">{items.map((item) => {
          const actor = item.actorId as unknown as { fullName?: string; email?: string };
          return <div key={String(item._id)} className="border-b border-[#E2E8F0] pb-3 last:border-0"><p className="text-sm font-semibold text-[#334155]">{item.action}</p><p className="mt-1 text-xs text-[#64748B]">{actor.fullName || actor.email || "System"} · {item.targetType} · {new Date(item.createdAt).toLocaleString()}</p></div>;
        })}</div>}
      </Card>
    </DashboardShell>
  );
}
