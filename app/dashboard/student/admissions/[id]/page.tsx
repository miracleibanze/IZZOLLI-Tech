import { notFound, redirect, unauthorized } from "next/navigation";
import { Suspense } from "react";
import { Types } from "mongoose";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Card } from "@/components/ui/card";
import { AdmissionsSubmissionForm } from "@/components/admissions/submission-form";
import { DocumentChecklist } from "@/components/admissions/document-list";
import { getCurrentPrincipal } from "@/lib/auth/authorization";
import { connectToDatabase } from "@/lib/mongodb";
import { AdmissionApplication, ApplicationDocumentChecklist, DynamicFormSubmission } from "@/models/admissions";

export default function StudentApplicationPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<main className="min-h-screen bg-[#F8FAFC]" aria-busy="true" />}>
      <StudentApplication params={params} />
    </Suspense>
  );
}

async function StudentApplication({ params }: { params: Promise<{ id: string }> }) {
  const principal = await getCurrentPrincipal();
  if (!principal) unauthorized();
  if (principal.accountType !== "STUDENT") redirect("/");
  const { id } = await params;
  if (!Types.ObjectId.isValid(id)) notFound();
  await connectToDatabase();
  const application = await AdmissionApplication.findOne({ _id: id, studentId: principal._id })
    .populate("universityId", "name country")
    .populate("programId", "name studyLevel")
    .populate("assignedAdvisorId", "fullName email")
    .lean();
  if (!application) notFound();
  const [documents, submissions] = await Promise.all([
    ApplicationDocumentChecklist.find({ applicationId: application._id }).sort({ createdAt: 1 }).lean(),
    DynamicFormSubmission.find({ contextType: "AdmissionApplication", contextId: application._id, studentId: principal._id }).sort({ createdAt: -1 }).lean(),
  ]);
  const university = application.universityId as unknown as { name: string; country: string };
  const program = application.programId as unknown as { name: string; studyLevel: string };
  const advisor = application.assignedAdvisorId as unknown as { fullName: string; email: string } | null;

  return (
    <DashboardShell fullName={principal.fullName} title={university.name} description={`${program.name} · ${String(program.studyLevel).toLowerCase()}`}>
      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <Card className="p-5 sm:p-6">
          <h2 className="font-bold text-[#123B75]">Application forms</h2>
          <div className="mt-5"><AdmissionsSubmissionForm applicationId={String(application._id)} /></div>
        </Card>
        <div className="space-y-5">
          <Card className="p-5">
            <h2 className="font-bold text-[#123B75]">Status</h2>
            <p className="mt-3 text-sm font-semibold text-[#0F172A]">{application.assistanceStatus.replaceAll("_", " ")}</p>
            {application.assignedAdvisorId ? <p className="mt-3 text-sm text-[#64748B]">Advisor: {advisor?.fullName || "Assigned"}</p> : null}
            {application.deadline ? <p className="mt-2 text-sm text-[#64748B]">Deadline: {new Date(application.deadline).toLocaleDateString()}</p> : null}
          </Card>
          <Card className="p-5">
            <h2 className="font-bold text-[#123B75]">Documents</h2>
            {documents.length === 0 ? <p className="mt-3 text-sm text-[#64748B]">No document requirements have been added.</p> : <div className="mt-3"><DocumentChecklist applicationId={String(application._id)} /></div>}
          </Card>
          <Card className="p-5">
            <h2 className="font-bold text-[#123B75]">Submitted forms</h2>
            {submissions.length === 0 ? <p className="mt-3 text-sm text-[#64748B]">No form submissions yet.</p> : <div className="mt-3 space-y-2">{submissions.map((submission) => <div key={String(submission._id)} className="rounded-lg bg-[#F8FAFC] p-3 text-sm"><p className="font-semibold text-[#334155]">Version {submission.formVersion}</p><p className="mt-1 text-xs text-[#64748B]">{submission.status.replaceAll("_", " ")}</p></div>)}</div>}
          </Card>
        </div>
      </div>
    </DashboardShell>
  );
}
