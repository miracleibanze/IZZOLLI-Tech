import { notFound } from "next/navigation";
import { PublicShell } from "@/components/public/public-shell";
import { Card } from "@/components/ui/card";
import { connectToDatabase } from "@/lib/mongodb";
import { Course, SubscriptionPlan } from "@/models/learning";
import { connection } from "next/server";
import { CourseEnrollment } from "@/components/learning/course-enrollment";

export default async function CourseDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await connection();
  await connectToDatabase();
  const course = await Course.findOne({ slug, status: "PUBLISHED" }).lean();
  if (!course) notFound();
  const plans = await SubscriptionPlan.find({ courseId: course._id, available: true }).sort({ price: 1 }).lean();

  return (
    <PublicShell title={course.title} description={course.summary}>
      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <Card className="p-6">
          <h2 className="font-bold text-[#123B75]">Course details</h2>
          <p className="mt-3 text-sm leading-7 text-[#64748B]">{course.description}</p>
          {(course.objectives as string[]).length ? <div className="mt-5"><h3 className="font-semibold text-[#0F172A]">Learning objectives</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-[#64748B]">{(course.objectives as string[]).map((objective) => <li key={objective}>{objective}</li>)}</ul></div> : null}
        </Card>
        <Card className="p-6">
          <h2 className="font-bold text-[#123B75]">Available plans</h2>
          {plans.length === 0 ? <p className="mt-3 text-sm text-[#64748B]">No plans are currently available.</p> : <div className="mt-4 space-y-3">{plans.map((plan) => <div key={String(plan._id)} className="rounded-xl border border-[#E2E8F0] p-4"><p className="font-semibold text-[#0F172A]">{plan.name}</p><p className="mt-1 text-sm text-[#64748B]">{plan.currency} {plan.price.toLocaleString()} · {plan.billingPeriod || "Billing period not specified"}</p></div>)}</div>}
          <CourseEnrollment
            courseId={String(course._id)}
            plans={plans.map((plan) => ({ id: String(plan._id), name: plan.name, price: plan.price, currency: plan.currency }))}
          />
        </Card>
      </div>
    </PublicShell>
  );
}
