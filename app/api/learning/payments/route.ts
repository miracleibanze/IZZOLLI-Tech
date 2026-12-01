import { Types } from "mongoose";
import { ApiError, assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import { requireCurrentPrincipal } from "@/lib/auth/authorization";
import { manualPaymentSchema } from "@/lib/auth/validation";
import { connectToDatabase } from "@/lib/mongodb";
import { Enrollment, Payment } from "@/models/learning";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const principal = await requireCurrentPrincipal();
    if (principal.accountType !== "STUDENT") throw new ApiError(403, "FORBIDDEN", "Student access is required.");
    const parsed = manualPaymentSchema.safeParse(await readJson(request));
    if (!parsed.success) return errorResponse(parsed.error);
    await connectToDatabase();
    const enrollment = await Enrollment.findOne({ _id: parsed.data.enrollmentId, studentId: principal._id }).select("courseId planId");
    if (!enrollment) throw new ApiError(404, "ENROLLMENT_NOT_FOUND", "Enrollment not found.");
    const payment = await Payment.create({
      studentId: principal._id,
      enrollmentId: new Types.ObjectId(parsed.data.enrollmentId),
      courseId: enrollment.courseId,
      planId: enrollment.planId,
      method: parsed.data.method,
      amount: parsed.data.amount,
      transactionReference: parsed.data.transactionReference,
      paidAt: parsed.data.paidAt,
      status: "PENDING",
    });
    await Enrollment.updateOne({ _id: enrollment._id }, { $set: { paymentStatus: "UNDER_REVIEW" } });
    return successResponse({ payment }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
