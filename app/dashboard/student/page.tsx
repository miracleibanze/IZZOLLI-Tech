import { redirect, unauthorized } from "next/navigation";
import { Suspense } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Card } from "@/components/ui/card";
import { getCurrentPrincipal, getDashboardPath } from "@/lib/auth/authorization";

export default function StudentDashboardPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-[#F8FAFC]" aria-busy="true" />}>
      <StudentDashboard />
    </Suspense>
  );
}

async function StudentDashboard() {
  const principal = await getCurrentPrincipal();
  if (!principal) {
    unauthorized();
  }
  if (principal.mustChangePassword) {
    redirect("/account/change-password");
  }
  if (principal.accountType !== "STUDENT") {
    redirect(getDashboardPath(principal));
  }

  const memberships = principal.memberships.map((membership) => ({
    title: membership === "ADMISSIONS" ? "Admissions assistance" : "Professional training",
    description:
      membership === "ADMISSIONS"
        ? "Your account is registered for university admissions support."
        : "Your account is registered for professional learning.",
  }));

  return (
    <DashboardShell
      fullName={principal.fullName}
      title="Student dashboard"
      description="Your student services are connected to this account."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {memberships.map((membership) => (
          <Card key={membership.title} className="p-5">
            <h2 className="font-semibold text-[#0F172A]">{membership.title}</h2>
            <p className="mt-2 text-sm leading-6 text-[#64748B]">
              {membership.description}
            </p>
          </Card>
        ))}
      </div>
    </DashboardShell>
  );
}
