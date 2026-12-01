import { PublicShell } from "@/components/public/public-shell";
import { Card } from "@/components/ui/card";
import { connectToDatabase } from "@/lib/mongodb";
import { Course } from "@/models/learning";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";

export default function CoursesPage() {
  return (
    <PublicShell title="Professional courses" description="Browse administrator-published courses and available learning plans.">
      <Suspense fallback={<Card className="p-6" aria-busy="true"><h2 className="font-bold text-[#123B75]">Loading course catalog</h2></Card>}>
        <PublishedCourses />
      </Suspense>
    </PublicShell>
  );
}

async function PublishedCourses() {
  await connection();
  let courses: Array<{
    _id: unknown;
    title: string;
    slug: string;
    summary: string;
    difficulty: string;
    duration?: string;
  }> = [];
  try {
    await connectToDatabase();
    courses = await Course.find({ status: "PUBLISHED" })
      .select("title slug summary difficulty duration")
      .sort({ title: 1 })
      .lean();
  } catch (error) {
    if (process.env.MONGODB_URI) throw error;
  }

  if (courses.length === 0) {
    return (
        <Card className="p-6"><h2 className="font-bold text-[#123B75]">Course catalog pending</h2><p className="mt-3 text-sm leading-7 text-[#64748B]">No courses are available until administrators publish course records.</p></Card>
    );
  }
  return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <Link key={String(course._id)} href={`/courses/${course.slug}`}>
              <Card className="h-full p-6 transition-colors hover:border-[#93B4F8]"><h2 className="font-bold text-[#123B75]">{course.title}</h2><p className="mt-2 text-sm text-[#64748B]">{String(course.difficulty).toLowerCase()} · {course.duration || "Duration not specified"}</p><p className="mt-3 line-clamp-3 text-sm leading-6 text-[#64748B]">{course.summary}</p></Card>
            </Link>
          ))}
        </div>
  );
}
