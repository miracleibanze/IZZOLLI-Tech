import Link from "next/link";
import { redirect, unauthorized } from "next/navigation";
import { Suspense } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Card } from "@/components/ui/card";
import { getCurrentPrincipal } from "@/lib/auth/authorization";
import { connectToDatabase } from "@/lib/mongodb";
import { AdmissionApplication } from "@/models/admissions";

export default function StudentAdmissionsIndexPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-[#F8FAFC]" aria-busy="true" />}>
      <StudentAdmissionsIndex />
    </Suspense>
  );
}

async function StudentAdmissionsIndex() {
  const principal = await getCurrentPrincipal();
  if (!principal) unauthorized();
  if (principal.accountType !== "STUDENT") redirect("/");
  await connectToDatabase();
  const applications = await AdmissionApplication.find({ studentId: principal._id })
    .populate("universityId", "name country")
    .populate("programId", "name")
    .sort({ createdAt: -1 })
    .lean();
  return (
    <DashboardShell fullName={principal.fullName} title="Admissions applications" description="Track your university assistance requests and submitted forms.">
      {applications.length === 0 ? (
        <Card className="p-6"><h2 className="font-bold text-[#123B75]">No applications yet</h2><p className="mt-2 text-sm text-[#64748B]">University application requests can be created through the admissions workflow.</p></Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {applications.map((application) => {
            const university = application.universityId as unknown as { name: string; country: string };
            const program = application.programId as unknown as { name: string };
            return (
              <Link key={String(application._id)} href={`/dashboard/student/admissions/${application._id}`}>
                <Card className="h-full p-5">
                  <h2 className="font-bold text-[#123B75]">{university.name}</h2>
                  <p className="mt-2 text-sm text-[#64748B]">{program.name} · {university.country}</p>
                  <p className="mt-3 text-xs font-semibold text-[#155EEF]">{application.assistanceStatus.replaceAll("_", " ")}</p>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </DashboardShell>
  );
}
