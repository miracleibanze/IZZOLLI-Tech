import { notFound } from "next/navigation";
import { PublicShell } from "@/components/public/public-shell";
import { Card } from "@/components/ui/card";
import { connectToDatabase } from "@/lib/mongodb";
import { University, UniversityProgram } from "@/models/admissions";
import { Types } from "mongoose";
import { connection } from "next/server";
import { AdmissionsApplicationRequest } from "@/components/admissions/application-request";

export default async function UniversityDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!Types.ObjectId.isValid(id)) notFound();
  await connection();
  await connectToDatabase();
  const university = await University.findOne({ _id: id, publicStatus: "PUBLISHED" }).lean();
  if (!university) notFound();
  const programs = await UniversityProgram.find({ universityId: university._id })
    .sort({ name: 1 })
    .lean();

  return (
    <PublicShell title={university.name} description={university.description ?? `Official university information for ${university.name}.`}>
      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <Card className="p-6">
          <h2 className="font-bold text-[#123B75]">Programs</h2>
          {programs.length === 0 ? <p className="mt-3 text-sm text-[#64748B]">No verified programs have been published.</p> : (
            <div className="mt-4 space-y-3">
              {programs.map((program) => (
                <div key={String(program._id)} className="rounded-xl border border-[#E2E8F0] p-4">
                  <p className="font-semibold text-[#0F172A]">{program.name}</p>
                  <p className="mt-1 text-sm text-[#64748B]">{program.field} · {String(program.studyLevel).toLowerCase()}</p>
                </div>
              ))}
            </div>
          )}
        </Card>
        <Card className="p-6">
          <h2 className="font-bold text-[#123B75]">Official information</h2>
          <p className="mt-3 text-sm leading-6 text-[#64748B]">{university.country}{university.location ? ` · ${university.location}` : ""}</p>
          {university.officialWebsiteUrl ? <a href={university.officialWebsiteUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex text-sm font-semibold text-[#155EEF]">Visit official website</a> : null}
        </Card>
      </div>
      <Card className="mt-5 p-6">
        <AdmissionsApplicationRequest
          universityId={String(university._id)}
          programs={programs.map((program) => ({ id: String(program._id), name: program.name, studyLevel: String(program.studyLevel) }))}
        />
      </Card>
    </PublicShell>
  );
}
