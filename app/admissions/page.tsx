import { PublicShell } from "@/components/public/public-shell";
import { Card } from "@/components/ui/card";
import { connectToDatabase } from "@/lib/mongodb";
import { University } from "@/models/admissions";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";

export default function AdmissionsPage() {
  return (
    <PublicShell title="University admissions" description="Discover verified university information and request coordinated admissions assistance.">
      <Suspense fallback={<Card className="p-6" aria-busy="true"><h2 className="font-bold text-[#123B75]">Loading university directory</h2></Card>}>
        <PublishedUniversities />
      </Suspense>
    </PublicShell>
  );
}

async function PublishedUniversities() {
  await connection();
  let universities: Array<{
    _id: unknown;
    name: string;
    country: string;
    location?: string;
    description?: string;
  }> = [];
  try {
    await connectToDatabase();
    universities = await University.find({ publicStatus: "PUBLISHED" })
      .select("name country location description officialWebsiteUrl assistanceAvailable")
      .sort({ name: 1 })
      .lean();
  } catch (error) {
    if (process.env.MONGODB_URI) throw error;
  }

  if (universities.length === 0) {
    return (
        <Card className="p-6"><h2 className="font-bold text-[#123B75]">University directory pending</h2><p className="mt-3 text-sm leading-7 text-[#64748B]">No university records are available until administrators publish verified public information.</p></Card>
    );
  }
  return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {universities.map((university) => (
            <Link key={String(university._id)} href={`/admissions/${university._id}`}>
              <Card className="h-full p-6 transition-colors hover:border-[#93B4F8]">
                <h2 className="font-bold text-[#123B75]">{university.name}</h2>
                <p className="mt-2 text-sm text-[#64748B]">{university.country}{university.location ? ` · ${university.location}` : ""}</p>
                {university.description ? <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#64748B]">{university.description}</p> : null}
              </Card>
            </Link>
          ))}
        </div>
  );
}
