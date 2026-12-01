import { Suspense } from "react";
import { redirect } from "next/navigation";
import { HomeLanding } from "@/components/home-landing";
import { getCurrentPrincipal, getDashboardPath } from "@/lib/auth/authorization";

export default function RootPage() {
  return (
    <Suspense fallback={<HomeLanding />}>
      <ResolveRootDestination />
    </Suspense>
  );
}

async function ResolveRootDestination() {
  const principal = await getCurrentPrincipal();
  if (principal) {
    if (principal.mustChangePassword) {
      redirect("/account/change-password");
    }
    redirect(getDashboardPath(principal));
  }
  return <HomeLanding />;
}
