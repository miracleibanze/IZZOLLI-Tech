import { PublicShell } from "@/components/public/public-shell";
import { Card } from "@/components/ui/card";
import { connectToDatabase } from "@/lib/mongodb";
import { Job } from "@/models/operations";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";

export default function CareersPage() {
  return (
    <PublicShell title="Careers" description="Browse published jobs and internships and submit accountless applications.">
      <Suspense fallback={<Card className="p-6" aria-busy="true"><h2 className="font-bold text-[#123B75]">Loading published listings</h2></Card>}>
        <PublishedJobs />
      </Suspense>
    </PublicShell>
  );
}

async function PublishedJobs() {
  await connection();
  let jobs: Array<{
    _id: unknown;
    title: string;
    department?: string;
    employmentType: string;
    location?: string;
    deadline: Date;
  }> = [];
  try {
    await connectToDatabase();
    jobs = await Job.find({ status: "PUBLISHED", deadline: { $gt: new Date() } })
      .select("title department employmentType location deadline")
      .sort({ deadline: 1 })
      .lean();
  } catch (error) {
    if (process.env.MONGODB_URI) throw error;
  }

  if (jobs.length === 0) {
    return (
        <Card className="p-6"><h2 className="font-bold text-[#123B75]">No published listings</h2><p className="mt-3 text-sm leading-7 text-[#64748B]">Job listings appear here only after authorized staff publish them.</p></Card>
    );
  }
  return (
        <div className="grid gap-4 md:grid-cols-2">
          {jobs.map((job) => (
            <Link key={String(job._id)} href={`/careers/${job._id}`}>
              <Card className="h-full p-6 transition-colors hover:border-[#93B4F8]"><h2 className="font-bold text-[#123B75]">{job.title}</h2><p className="mt-2 text-sm text-[#64748B]">{job.department || "Department not specified"} · {String(job.employmentType).toLowerCase().replaceAll("_", " ")}</p><p className="mt-3 text-sm text-[#64748B]">{job.location || "Location not specified"} · Deadline {job.deadline.toLocaleDateString()}</p></Card>
            </Link>
          ))}
        </div>
  );
}
