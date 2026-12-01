import { forbidden, notFound, unauthorized } from "next/navigation";
import { Suspense } from "react";
import { Types } from "mongoose";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Card } from "@/components/ui/card";
import { AdminApplicationActions } from "@/components/admissions/admin-actions";
import { getCurrentPrincipal } from "@/lib/auth/authorization";
import { connectToDatabase } from "@/lib/mongodb";
import { AdmissionApplication, ApplicationDocumentChecklist, DynamicFormSubmission } from "@/models/admissions";

export default function AdminApplicationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<main className="min-h-screen bg-[#F8FAFC]" aria-busy="true" />}>
      <AdminApplicationDetail params={params} />
    </Suspense>
  );
}

async function AdminApplicationDetail({ params }: { params: Promise<{ id: string }> }) {
  const principal = await getCurrentPrincipal();
  if (!principal) unauthorized();
  if (!principal.permissions.includes("applications.read")) forbidden();
  const { id } = await params;
  if (!Types.ObjectId.isValid(id)) notFound();
  await connectToDatabase();
  const application = await AdmissionApplication.findById(id)
    .populate("studentId", "fullName email")
    .populate("universityId", "name country")
    .populate("programId", "name studyLevel")
    .populate("assignedAdvisorId", "fullName email")
    .lean();
  if (!application) notFound();
  const [documents, submissions] = await Promise.all([
    ApplicationDocumentChecklist.find({ applicationId: application._id }).sort({ createdAt: 1 }).lean(),
    DynamicFormSubmission.find({ contextType: "AdmissionApplication", contextId: application._id }).sort({ createdAt: -1 }).lean(),
  ]);
  const student = application.studentId as unknown as { fullName: string; email: string };
  const university = application.universityId as unknown as { name: string; country: string };
  const program = application.programId as unknown as { name: string };

  return (
    <DashboardShell fullName={principal.fullName} title="Application review" description={`${student.fullName} · ${university.name}`}>
      <div className="grid gap-5 lg:grid-cols-[1fr_380px]">
        <div className="space-y-5">
          <Card className="p-5">
            <h2 className="font-bold text-[#123B75]">Applicant</h2>
            <p className="mt-3 text-sm font-semibold text-[#334155]">{student.fullName}</p>
            <p className="mt-1 text-sm text-[#64748B]">{student.email}</p>
            <p className="mt-3 text-sm text-[#334155]">{program.name} · {university.country}</p>
          </Card>
          <Card className="p-5">
            <h2 className="font-bold text-[#123B75]">Document checklist</h2>
            {documents.length === 0 ? <p className="mt-3 text-sm text-[#64748B]">No requirements recorded.</p> : <div className="mt-3 space-y-2">{documents.map((document) => <div key={String(document._id)} className="rounded-lg bg-[#F8FAFC] p-3"><p className="text-sm font-semibold text-[#334155]">{document.label}</p><p className="mt-1 text-xs text-[#64748B]">{document.status.replaceAll("_", " ")}</p>{document.externalUrl ? <a href={document.externalUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs font-semibold text-[#155EEF]">Open submitted link</a> : null}</div>)}</div>}
          </Card>
          <Card className="p-5">
            <h2 className="font-bold text-[#123B75]">Status history</h2>
            {application.statusHistory.length === 0 ? <p className="mt-3 text-sm text-[#64748B]">No history recorded.</p> : <div className="mt-3 space-y-2">{(application.statusHistory as unknown as Array<{ toStatus: string; note?: string }>).map((entry, index) => <div key={index} className="border-l-2 border-[#155EEF] pl-3"><p className="text-sm font-semibold text-[#334155]">{entry.toStatus.replaceAll("_", " ")}</p>{entry.note ? <p className="mt-1 text-xs text-[#64748B]">{entry.note}</p> : null}</div>)}</div>}
          </Card>
        </div>
        <Card className="p-5">
          <AdminApplicationActions
            applicationId={String(application._id)}
            submissions={submissions.map((submission) => ({ id: String(submission._id), status: submission.status, formVersion: submission.formVersion }))}
          />
        </Card>
      </div>
    </DashboardShell>
  );
}
