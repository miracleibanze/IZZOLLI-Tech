import { forbidden, unauthorized } from "next/navigation";
import { Suspense } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Card } from "@/components/ui/card";
import { AdmissionsFormManager } from "@/components/admissions/form-manager";
import { getCurrentPrincipal } from "@/lib/auth/authorization";

export default function AdmissionsFormsPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-[#F8FAFC]" aria-busy="true" />}>
      <AdmissionsForms />
    </Suspense>
  );
}

async function AdmissionsForms() {
  const principal = await getCurrentPrincipal();
  if (!principal) unauthorized();
  if (!principal.permissions.includes("forms.create")) forbidden();
  return (
    <DashboardShell fullName={principal.fullName} title="Admissions forms" description="Create draft definitions and publish immutable application forms.">
      <Card className="max-w-3xl p-5 sm:p-6"><AdmissionsFormManager /></Card>
    </DashboardShell>
  );
}
