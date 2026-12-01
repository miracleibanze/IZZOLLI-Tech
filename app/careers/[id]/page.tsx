import { Types } from "mongoose";
import { notFound } from "next/navigation";
import { PublicShell } from "@/components/public/public-shell";
import { Card } from "@/components/ui/card";
import { connectToDatabase } from "@/lib/mongodb";
import { Job } from "@/models/operations";
import { connection } from "next/server";
import { JobApplicationForm } from "@/components/careers/job-application-form";

export default async function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!Types.ObjectId.isValid(id)) notFound();
  await connection();
  await connectToDatabase();
  const job = await Job.findOne({ _id: id, status: "PUBLISHED", deadline: { $gt: new Date() } }).lean();
  if (!job) notFound();
  return (
    <PublicShell title={job.title} description={`${job.location || "Location not specified"} · ${String(job.employmentType).toLowerCase().replaceAll("_", " ")}`}>
      <Card className="max-w-3xl p-6">
        <h2 className="font-bold text-[#123B75]">Role description</h2>
        <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-[#64748B]">{job.description}</p>
        {(job.responsibilities as string[]).length ? <div className="mt-5"><h3 className="font-semibold text-[#0F172A]">Responsibilities</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[#64748B]">{(job.responsibilities as string[]).map((item) => <li key={item}>{item}</li>)}</ul></div> : null}
        {(job.qualifications as string[]).length ? <div className="mt-5"><h3 className="font-semibold text-[#0F172A]">Qualifications</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[#64748B]">{(job.qualifications as string[]).map((item) => <li key={item}>{item}</li>)}</ul></div> : null}
        <p className="mt-6 text-sm font-semibold text-[#475569]">Application deadline: {job.deadline.toLocaleDateString()}</p>
        <JobApplicationForm jobId={String(job._id)} />
      </Card>
    </PublicShell>
  );
}
