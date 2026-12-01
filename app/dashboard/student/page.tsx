import { redirect, unauthorized } from "next/navigation";
import { Suspense } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Card } from "@/components/ui/card";
import { getCurrentPrincipal, getDashboardPath } from "@/lib/auth/authorization";
import { connectToDatabase } from "@/lib/mongodb";
import { Enrollment, AssignmentSubmission, Grade } from "@/models/learning";
import Link from "next/link";

export default function StudentDashboardPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-[#F8FAFC]" aria-busy="true" />}>
      <StudentDashboard />
    </Suspense>
  );
}

async function StudentDashboard() {
  const principal = await getCurrentPrincipal();
  if (!principal) {
    unauthorized();
  }
  if (principal.mustChangePassword) {
    redirect("/account/change-password");
  }
  if (principal.accountType !== "STUDENT") {
    redirect(getDashboardPath(principal));
  }

  const memberships = principal.memberships.map((membership) => ({
    title: membership === "ADMISSIONS" ? "Admissions assistance" : "Professional training",
    description:
      membership === "ADMISSIONS"
        ? "Your account is registered for university admissions support."
        : "Your account is registered for professional learning.",
  }));
  await connectToDatabase();
  const [enrollments, submissions, publishedGrades] = await Promise.all([
    Enrollment.find({ studentId: principal._id }).populate("courseId", "title slug").sort({ createdAt: -1 }).lean(),
    AssignmentSubmission.find({ studentId: principal._id }).sort({ createdAt: -1 }).limit(20).lean(),
    Grade.find({ studentId: principal._id, publishedAt: { $ne: null } }).sort({ publishedAt: -1 }).limit(20).lean(),
  ]);

  return (
    <DashboardShell
      fullName={principal.fullName}
      title="Student dashboard"
      description="Your student services are connected to this account."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {memberships.map((membership) => (
          <Card key={membership.title} className="p-5">
            <h2 className="font-semibold text-[#0F172A]">{membership.title}</h2>
            <p className="mt-2 text-sm leading-6 text-[#64748B]">
              {membership.description}
            </p>
          </Card>
        ))}
      </div>
      {enrollments.length ? (
        <div className="mt-6">
          <h2 className="text-lg font-bold text-[#123B75]">Learning enrollments</h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            {enrollments.map((enrollment) => {
              const course = enrollment.courseId as unknown as { title: string; slug: string };
              return (
                <Card key={String(enrollment._id)} className="p-5">
                  <h3 className="font-semibold text-[#0F172A]">{course.title}</h3>
                  <p className="mt-2 text-sm text-[#64748B]">{enrollment.status.replaceAll("_", " ")} · {enrollment.progress}% complete</p>
                  <p className="mt-1 text-xs text-[#64748B]">Payment: {enrollment.paymentStatus.replaceAll("_", " ")}</p>
                  {enrollment.status === "ACTIVE" ? <Link href={`/dashboard/student/learning/${String(enrollment.courseId)}`} className="mt-3 inline-flex text-sm font-semibold text-[#155EEF]">Continue learning</Link> : null}
                </Card>
              );
            })}
          </div>
        </div>
      ) : null}
      {publishedGrades.length ? (
        <div className="mt-6">
          <h2 className="text-lg font-bold text-[#123B75]">Published grades</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {publishedGrades.map((grade) => <Card key={String(grade._id)} className="p-4"><p className="font-semibold text-[#334155]">{grade.sourceType}</p><p className="mt-1 text-sm text-[#64748B]">{grade.marks} marks</p>{grade.feedback ? <p className="mt-2 text-xs text-[#64748B]">{grade.feedback}</p> : null}</Card>)}
          </div>
        </div>
      ) : null}
    </DashboardShell>
  );
}
