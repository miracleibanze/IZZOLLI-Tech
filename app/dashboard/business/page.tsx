import { redirect, unauthorized } from "next/navigation";
import { Suspense } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Card } from "@/components/ui/card";
import { getCurrentPrincipal, getDashboardPath } from "@/lib/auth/authorization";

export default function BusinessDashboardPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-[#F8FAFC]" aria-busy="true" />}>
      <BusinessDashboard />
    </Suspense>
  );
}

async function BusinessDashboard() {
  const principal = await getCurrentPrincipal();
  if (!principal) {
    unauthorized();
  }
  if (principal.mustChangePassword) {
    redirect("/account/change-password");
  }
  if (principal.accountType !== "BUSINESS") {
    redirect(getDashboardPath(principal));
  }

  return (
    <DashboardShell
      fullName={principal.fullName}
      title="Business dashboard"
      description="Your business account is separate from student enrollment."
    >
      <Card className="max-w-2xl p-5">
        <h2 className="font-semibold text-[#0F172A]">Account access</h2>
        <p className="mt-2 text-sm leading-6 text-[#64748B]">
          This account is active. Business profiles and service request workflows
          will be added in the Business phase.
        </p>
      </Card>
    </DashboardShell>
  );
}
