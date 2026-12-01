import { Types } from "mongoose";
import { z } from "zod";
import { ApiError, assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import { requirePermission } from "@/lib/auth/authorization";
import { connectToDatabase } from "@/lib/mongodb";
import { writeAuditLog } from "@/lib/auth/audit";
import { Enrollment, Payment } from "@/models/learning";
import { createNotification } from "@/lib/notifications";
import mongoose from "mongoose";

const verifySchema = z.object({
  status: z.enum(["VERIFIED", "REJECTED"]),
  reviewNote: z.string().trim().max(3000).optional(),
}).strict();

function isTransactionsUnsupported(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const candidate = error as { code?: number; message?: string };
  return candidate.code === 20 ||
    /transaction numbers are only allowed/i.test(candidate.message ?? "");
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    const actor = await requirePermission("payments.verify");
    const { id } = await params;
    if (!Types.ObjectId.isValid(id)) throw new ApiError(400, "INVALID_ID", "Payment ID is invalid.");
    const parsed = verifySchema.safeParse(await readJson(request));
    if (!parsed.success) return errorResponse(parsed.error);
    await connectToDatabase();
    const databaseSession = await mongoose.startSession();
    try {
      let paymentId: Types.ObjectId | undefined;
      await databaseSession.withTransaction(async () => {
        const payment = await Payment.findById(id).session(databaseSession);
        if (!payment) throw new ApiError(404, "PAYMENT_NOT_FOUND", "Payment not found.");
        if (!["PENDING", "UNDER_REVIEW"].includes(payment.status)) {
          throw new ApiError(409, "PAYMENT_ALREADY_REVIEWED", "This payment has already reached a final state.");
        }
        const beforeStatus = payment.status;
        payment.status = parsed.data.status;
        payment.reviewNote = parsed.data.reviewNote;
        payment.reviewedBy = actor._id;
        payment.reviewedAt = new Date();
        await payment.save({ session: databaseSession });
        await Enrollment.updateOne(
          { _id: payment.enrollmentId },
          { $set: {
            paymentStatus: parsed.data.status,
            status: parsed.data.status === "VERIFIED" ? "ACTIVE" : "PENDING_PAYMENT",
            startDate: parsed.data.status === "VERIFIED" ? new Date() : undefined,
          } },
          { session: databaseSession },
        );
        await writeAuditLog({
          actorId: actor._id,
          action: "payment.review",
          targetType: "Payment",
          targetId: payment._id,
          before: { status: beforeStatus },
          after: { status: parsed.data.status, reviewNote: parsed.data.reviewNote },
          session: databaseSession,
        });
        await createNotification({
          recipientId: payment.studentId,
          title: "Course payment reviewed",
          message: `Your payment was ${parsed.data.status.toLowerCase()}.`,
          resourceType: "Payment",
          resourceId: payment._id,
          session: databaseSession,
        });
        paymentId = payment._id;
      });
      if (!paymentId) throw new Error("Payment review transaction completed without a payment.");
      return successResponse({ paymentId: paymentId.toString(), status: parsed.data.status });
    } catch (error) {
      if (isTransactionsUnsupported(error)) {
        throw new ApiError(
          503,
          "PAYMENT_DATABASE_SETUP_REQUIRED",
          "Payment review requires MongoDB transactions. Configure a replica set or MongoDB Atlas.",
        );
      }
      throw error;
    } finally {
      await databaseSession.endSession();
    }
  } catch (error) {
    return errorResponse(error);
  }
}
