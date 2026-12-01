import { Types } from "mongoose";
import { z } from "zod";
import { ApiError, assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import { requirePermission } from "@/lib/auth/authorization";
import { connectToDatabase } from "@/lib/mongodb";
import { writeAuditLog } from "@/lib/auth/audit";
import { Enrollment, Payment } from "@/models/learning";
import { createNotification } from "@/lib/notifications";

const verifySchema = z.object({
  status: z.enum(["VERIFIED", "REJECTED"]),
  reviewNote: z.string().trim().max(3000).optional(),
}).strict();

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    const actor = await requirePermission("payments.verify");
    const { id } = await params;
    if (!Types.ObjectId.isValid(id)) throw new ApiError(400, "INVALID_ID", "Payment ID is invalid.");
    const parsed = verifySchema.safeParse(await readJson(request));
    if (!parsed.success) return errorResponse(parsed.error);
    await connectToDatabase();
    const payment = await Payment.findById(id);
    if (!payment) throw new ApiError(404, "PAYMENT_NOT_FOUND", "Payment not found.");
    const beforeStatus = payment.status;
    payment.status = parsed.data.status;
    payment.reviewNote = parsed.data.reviewNote;
    payment.reviewedBy = actor._id;
    payment.reviewedAt = new Date();
    await payment.save();
    await Enrollment.updateOne(
      { _id: payment.enrollmentId },
      { $set: {
        paymentStatus: parsed.data.status,
        status: parsed.data.status === "VERIFIED" ? "ACTIVE" : "PENDING_PAYMENT",
        startDate: parsed.data.status === "VERIFIED" ? new Date() : undefined,
      } },
    );
    await writeAuditLog({
      actorId: actor._id,
      action: "payment.review",
      targetType: "Payment",
      targetId: payment._id,
      before: { status: beforeStatus },
      after: { status: parsed.data.status, reviewNote: parsed.data.reviewNote },
    });
    await createNotification({
      recipientId: payment.studentId,
      title: "Course payment reviewed",
      message: `Your payment was ${parsed.data.status.toLowerCase()}.`,
      resourceType: "Payment",
      resourceId: payment._id,
    });
    return successResponse({ paymentId: payment._id.toString(), status: payment.status });
  } catch (error) {
    return errorResponse(error);
  }
}
