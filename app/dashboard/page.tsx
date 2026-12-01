import { redirect, unauthorized } from "next/navigation";
import { Suspense } from "react";
import { getCurrentPrincipal, getDashboardPath } from "@/lib/auth/authorization";

export default function DashboardEntryPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-[#F8FAFC]" aria-busy="true" />}>
      <ResolveDashboard />
    </Suspense>
  );
}

async function ResolveDashboard(): Promise<never> {
  const principal = await getCurrentPrincipal();
  if (!principal) {
    unauthorized();
  }
  if (principal.mustChangePassword) {
    redirect("/account/change-password");
  }
  redirect(getDashboardPath(principal));
}
