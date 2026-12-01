import { redirect, unauthorized } from "next/navigation";
import { Suspense } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Card } from "@/components/ui/card";
import { getCurrentPrincipal } from "@/lib/auth/authorization";

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-[#F8FAFC]" aria-busy="true" />}>
      <AdminDashboard />
    </Suspense>
  );
}

async function AdminDashboard() {
  const principal = await getCurrentPrincipal();
  if (!principal) {
    unauthorized();
  }
  if (principal.mustChangePassword) {
    redirect("/account/change-password");
  }
  if (principal.accountType !== "STAFF" || principal.roles.length === 0) {
    redirect("/");
  }

  return (
    <DashboardShell
      fullName={principal.fullName}
      title="Staff dashboard"
      description="Your staff access is determined by the roles and permissions assigned to your account."
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="font-semibold text-[#0F172A]">Assigned roles</h2>
          <ul className="mt-3 space-y-2 text-sm text-[#475569]">
            {principal.roles.map((role) => (
              <li key={String(role._id)}>{role.name.replaceAll("_", " ")}</li>
            ))}
          </ul>
        </Card>
        <Card className="p-5">
          <h2 className="font-semibold text-[#0F172A]">Available permissions</h2>
          {principal.permissions.length ? (
            <ul className="mt-3 space-y-2 text-sm text-[#475569]">
              {principal.permissions.map((permission) => (
                <li key={permission}>{permission}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm leading-6 text-[#64748B]">
              No permissions are currently assigned. Contact a super administrator.
            </p>
          )}
        </Card>
      </div>
    </DashboardShell>
  );
}
