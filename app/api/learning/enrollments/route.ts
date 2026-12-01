import { Types } from "mongoose";
import { ApiError, assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import { requireCurrentPrincipal } from "@/lib/auth/authorization";
import { courseEnrollmentSchema } from "@/lib/auth/validation";
import { connectToDatabase } from "@/lib/mongodb";
import { Course, Enrollment, SubscriptionPlan } from "@/models/learning";

export async function GET() {
  try {
    const principal = await requireCurrentPrincipal();
    if (principal.accountType !== "STUDENT") throw new ApiError(403, "FORBIDDEN", "Student access is required.");
    await connectToDatabase();
    const items = await Enrollment.find({ studentId: principal._id })
      .populate("courseId", "title slug")
      .populate("planId", "name price currency")
      .sort({ createdAt: -1 })
      .lean();
    return successResponse({ items });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const principal = await requireCurrentPrincipal();
    if (principal.accountType !== "STUDENT") throw new ApiError(403, "FORBIDDEN", "Student access is required.");
    if (!principal.memberships.includes("TRAINING")) throw new ApiError(403, "TRAINING_MEMBERSHIP_REQUIRED", "Your account is not enrolled for training.");
    const parsed = courseEnrollmentSchema.safeParse(await readJson(request));
    if (!parsed.success) return errorResponse(parsed.error);
    await connectToDatabase();
    const course = await Course.findOne({ _id: parsed.data.courseId, status: "PUBLISHED" }).select("_id");
    const plan = await SubscriptionPlan.findOne({ _id: parsed.data.planId, courseId: parsed.data.courseId, available: true }).select("_id");
    if (!course || !plan) throw new ApiError(404, "COURSE_PLAN_NOT_FOUND", "The selected course or plan was not found.");
    const existing = await Enrollment.findOne({ studentId: principal._id, courseId: course._id, status: { $nin: ["COMPLETED", "CANCELLED"] } }).select("_id");
    if (existing) throw new ApiError(409, "ENROLLMENT_EXISTS", "An active enrollment already exists for this course.");
    const enrollment = await Enrollment.create({
      studentId: principal._id,
      courseId: new Types.ObjectId(parsed.data.courseId),
      planId: new Types.ObjectId(parsed.data.planId),
      status: "PENDING_PAYMENT",
      paymentStatus: "PENDING",
    });
    return successResponse({ enrollment }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
