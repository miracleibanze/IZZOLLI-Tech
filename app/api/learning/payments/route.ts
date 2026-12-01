import { Types } from "mongoose";
import { ApiError, assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import { requireCurrentPrincipal } from "@/lib/auth/authorization";
import { manualPaymentSchema } from "@/lib/auth/validation";
import { connectToDatabase } from "@/lib/mongodb";
import { Enrollment, Payment, SubscriptionPlan } from "@/models/learning";
import { validatePaymentAmount } from "@/lib/learning/workflows";
import mongoose from "mongoose";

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
    const plan = await SubscriptionPlan.findById(enrollment.planId).select("price currency");
    if (!plan) throw new ApiError(404, "PLAN_NOT_FOUND", "The enrollment plan was not found.");
    if (!validatePaymentAmount(parsed.data.amount, plan.price)) {
      throw new ApiError(422, "PAYMENT_AMOUNT_INVALID", "The submitted amount must equal the selected plan price.");
    }
    if (parsed.data.currency && parsed.data.currency.toUpperCase() !== plan.currency.toUpperCase()) {
      throw new ApiError(422, "PAYMENT_CURRENCY_INVALID", "The submitted currency does not match the selected plan.");
    }
    const databaseSession = await mongoose.startSession();
    try {
      let paymentId: Types.ObjectId | undefined;
      await databaseSession.withTransaction(async () => {
        const existingPayment = await Payment.findOne({
          enrollmentId: enrollment._id,
          status: { $in: ["PENDING", "UNDER_REVIEW"] },
        }).session(databaseSession);
        if (existingPayment) {
          throw new ApiError(409, "PAYMENT_ALREADY_SUBMITTED", "A payment is already awaiting review for this enrollment.");
        }
        const [payment] = await Payment.create([{
          studentId: principal._id,
          enrollmentId: new Types.ObjectId(parsed.data.enrollmentId),
          courseId: enrollment.courseId,
          planId: enrollment.planId,
          method: parsed.data.method,
          amount: parsed.data.amount,
          currency: plan.currency,
          transactionReference: parsed.data.transactionReference,
          paidAt: parsed.data.paidAt,
          status: "PENDING",
        }], { session: databaseSession });
        await Enrollment.updateOne(
          { _id: enrollment._id },
          { $set: { paymentStatus: "UNDER_REVIEW" } },
          { session: databaseSession },
        );
        paymentId = payment._id;
      });
      if (!paymentId) throw new Error("Payment submission transaction completed without a payment.");
      return successResponse({ paymentId: paymentId.toString(), status: "PENDING" }, 201);
    } catch (error) {
      if (error && typeof error === "object") {
        const candidate = error as { code?: number; message?: string };
        if (candidate.code === 20 || /transaction numbers are only allowed/i.test(candidate.message ?? "")) {
          throw new ApiError(
            503,
            "PAYMENT_DATABASE_SETUP_REQUIRED",
            "Payment submission requires MongoDB transactions. Configure a replica set or MongoDB Atlas.",
          );
        }
      }
      throw error;
    } finally {
      await databaseSession.endSession();
    }
  } catch (error) {
    return errorResponse(error);
  }
}
