import { forbidden, unauthorized } from "next/navigation";
import { Suspense } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Card } from "@/components/ui/card";
import { CourseAdmin } from "@/components/learning/course-admin";
import { getCurrentPrincipal } from "@/lib/auth/authorization";

export default function AdminLearningPage() {
  return <Suspense fallback={<main className="min-h-screen bg-[#F8FAFC]" aria-busy="true" />}><AdminLearning /></Suspense>;
}

async function AdminLearning() {
  const principal = await getCurrentPrincipal();
  if (!principal) unauthorized();
  if (!principal.permissions.includes("courses.create")) forbidden();
  return (
    <DashboardShell fullName={principal.fullName} title="Learning administration" description="Create courses and manage the course hierarchy.">
      <Card className="max-w-4xl p-5 sm:p-6"><CourseAdmin /></Card>
    </DashboardShell>
  );
}
