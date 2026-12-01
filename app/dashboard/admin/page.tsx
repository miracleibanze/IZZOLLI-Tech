import { redirect, unauthorized } from "next/navigation";
import { Suspense } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Card } from "@/components/ui/card";
import { getCurrentPrincipal } from "@/lib/auth/authorization";
import { connectToDatabase } from "@/lib/mongodb";
import { AdmissionApplication } from "@/models/admissions";
import { Enrollment, Payment } from "@/models/learning";
import { JobApplication, BusinessRequest } from "@/models/operations";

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
  await connectToDatabase();
  const [applications, activeEnrollments, pendingPayments, openBusinessRequests, careerApplications] = await Promise.all([
    AdmissionApplication.countDocuments(),
    Enrollment.countDocuments({ status: "ACTIVE" }),
    Payment.countDocuments({ status: "PENDING" }),
    BusinessRequest.countDocuments({ status: { $in: ["REQUESTED", "UNDER_REVIEW"] } }),
    JobApplication.countDocuments(),
  ]);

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
      {principal.permissions.includes("reports.read") ? (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[["Admissions", applications], ["Active enrollments", activeEnrollments], ["Pending payments", pendingPayments], ["Business requests", openBusinessRequests], ["Career applications", careerApplications]].map(([label, value]) => <Card key={String(label)} className="p-4"><p className="text-xs font-semibold text-[#64748B]">{label}</p><p className="mt-2 text-2xl font-bold text-[#123B75]">{String(value)}</p></Card>)}
        </div>
      ) : null}
    </DashboardShell>
  );
}
