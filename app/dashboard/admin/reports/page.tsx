import { forbidden, unauthorized } from "next/navigation";
import { Suspense } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Card } from "@/components/ui/card";
import { getCurrentPrincipal } from "@/lib/auth/authorization";
import { connectToDatabase } from "@/lib/mongodb";
import { AdmissionApplication } from "@/models/admissions";
import { Enrollment, Payment, AssignmentSubmission } from "@/models/learning";
import { BusinessRequest, Meeting, JobApplication, VolunteerApplication, Event } from "@/models/operations";

export default function ReportsPage() {
  return <Suspense fallback={<main className="min-h-screen bg-[#F8FAFC]" aria-busy="true" />}><Reports /></Suspense>;
}

async function Reports() {
  const principal = await getCurrentPrincipal();
  if (!principal) unauthorized();
  if (!principal.permissions.includes("reports.read")) forbidden();
  await connectToDatabase();
  const [admissions, activeEnrollments, pendingPayments, pendingGrading, openBusinessRequests, meetings, careers, volunteers, events] = await Promise.all([
    AdmissionApplication.countDocuments(),
    Enrollment.countDocuments({ status: "ACTIVE" }),
    Payment.countDocuments({ status: "PENDING" }),
    AssignmentSubmission.countDocuments({ gradeStatus: "PENDING" }),
    BusinessRequest.countDocuments({ status: { $in: ["REQUESTED", "UNDER_REVIEW"] } }),
    Meeting.countDocuments(),
    JobApplication.countDocuments(),
    VolunteerApplication.countDocuments(),
    Event.countDocuments({ status: "PUBLISHED" }),
  ]);
  const metrics = [
    ["Admissions applications", admissions],
    ["Active enrollments", activeEnrollments],
    ["Pending payments", pendingPayments],
    ["Pending grading", pendingGrading],
    ["Open business requests", openBusinessRequests],
    ["Meetings", meetings],
    ["Career applications", careers],
    ["Volunteer applications", volunteers],
    ["Published events", events],
  ] as const;
  return (
    <DashboardShell fullName={principal.fullName} title="Reports" description="Department reports are served directly from operational database records.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {metrics.map(([label, value]) => <Card key={label} className="p-5"><p className="text-xs font-semibold text-[#64748B]">{label}</p><p className="mt-2 text-3xl font-bold text-[#123B75]">{value}</p></Card>)}
      </div>
    </DashboardShell>
  );
}
