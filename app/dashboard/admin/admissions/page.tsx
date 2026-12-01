import { forbidden, unauthorized } from "next/navigation";
import { Suspense } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Card } from "@/components/ui/card";
import { getCurrentPrincipal } from "@/lib/auth/authorization";
import { connectToDatabase } from "@/lib/mongodb";
import { AdmissionApplication } from "@/models/admissions";

export default function AdminAdmissionsPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-[#F8FAFC]" aria-busy="true" />}>
      <AdminAdmissions />
    </Suspense>
  );
}

async function AdminAdmissions() {
  const principal = await getCurrentPrincipal();
  if (!principal) unauthorized();
  if (!principal.permissions.includes("applications.read")) forbidden();
  await connectToDatabase();
  const applications = await AdmissionApplication.find()
    .populate("studentId", "fullName email")
    .populate("universityId", "name country")
    .populate("programId", "name studyLevel")
    .populate("assignedAdvisorId", "fullName")
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  return (
    <DashboardShell fullName={principal.fullName} title="Admissions administration" description="Review applications, advisor assignments, status history, forms, and document requirements.">
      {applications.length === 0 ? (
        <Card className="p-6"><h2 className="font-bold text-[#123B75]">No applications</h2><p className="mt-2 text-sm text-[#64748B]">Student admissions requests will appear here.</p></Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {applications.map((application) => {
            const student = application.studentId as unknown as { fullName: string; email: string };
            const university = application.universityId as unknown as { name: string; country: string };
            const program = application.programId as unknown as { name: string };
            const advisor = application.assignedAdvisorId as unknown as { fullName: string } | null;
            return (
              <Card key={String(application._id)} className="p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#155EEF]">{application.assistanceStatus.replaceAll("_", " ")}</p>
                <h2 className="mt-2 font-bold text-[#123B75]">{student.fullName}</h2>
                <p className="mt-1 text-sm text-[#64748B]">{student.email}</p>
                <p className="mt-3 text-sm text-[#334155]">{university.name} · {program.name}</p>
                <p className="mt-2 text-xs text-[#64748B]">{advisor ? `Advisor: ${advisor.fullName}` : "No advisor assigned"}</p>
                <a href={`/dashboard/admin/admissions/${application._id}`} className="mt-4 inline-flex min-h-10 items-center rounded-lg border border-[#CBD5E1] px-4 text-sm font-semibold text-[#155EEF]">Review application</a>
              </Card>
            );
          })}
        </div>
      )}
    </DashboardShell>
  );
}
