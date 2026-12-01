import { Types } from "mongoose";
import { notFound, redirect, unauthorized } from "next/navigation";
import { Suspense } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { LearningWorkspace } from "@/components/learning/learning-workspace";
import { getCurrentPrincipal } from "@/lib/auth/authorization";
import { connectToDatabase } from "@/lib/mongodb";
import { Course, Enrollment } from "@/models/learning";

export default function StudentCoursePage({ params }: { params: Promise<{ courseId: string }> }) {
  return <Suspense fallback={<main className="min-h-screen bg-[#F8FAFC]" aria-busy="true" />}><StudentCourse params={params} /></Suspense>;
}

async function StudentCourse({ params }: { params: Promise<{ courseId: string }> }) {
  const principal = await getCurrentPrincipal();
  if (!principal) unauthorized();
  if (principal.accountType !== "STUDENT") redirect("/");
  const { courseId } = await params;
  if (!Types.ObjectId.isValid(courseId)) notFound();
  await connectToDatabase();
  const course = await Course.findById(courseId).lean();
  if (!course) notFound();
  const enrollment = await Enrollment.findOne({ studentId: principal._id, courseId, status: "ACTIVE", paymentStatus: "VERIFIED" }).lean();
  if (!enrollment) redirect("/dashboard/student");
  return (
    <DashboardShell fullName={principal.fullName} title={course.title} description={`${course.summary} · ${enrollment.progress}% complete`}>
      <LearningWorkspace courseId={String(course._id)} />
    </DashboardShell>
  );
}
