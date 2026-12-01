import { Types } from "mongoose";
import { z } from "zod";
import { ApiError, assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import { requirePermission } from "@/lib/auth/authorization";
import { connectToDatabase } from "@/lib/mongodb";
import { writeAuditLog } from "@/lib/auth/audit";
import { DynamicFormSubmission } from "@/models/admissions";

const correctionSchema = z.object({
  note: z.string().trim().min(3).max(2000),
}).strict();

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    assertSameOrigin(request);
    const actor = await requirePermission("applications.review");
    const { id } = await params;
    if (!Types.ObjectId.isValid(id)) throw new ApiError(400, "INVALID_ID", "Submission ID is invalid.");
    const parsed = correctionSchema.safeParse(await readJson(request));
    if (!parsed.success) return errorResponse(parsed.error);
    await connectToDatabase();
    const submission = await DynamicFormSubmission.findById(id);
    if (!submission) throw new ApiError(404, "SUBMISSION_NOT_FOUND", "Submission not found.");
    submission.status = "CORRECTION_REQUESTED";
    await submission.save();
    await writeAuditLog({
      actorId: actor._id,
      action: "admissions.submission.correction_request",
      targetType: "DynamicFormSubmission",
      targetId: submission._id,
      before: { status: "SUBMITTED" },
      after: { status: "CORRECTION_REQUESTED", note: parsed.data.note },
    });
    return successResponse({ submissionId: submission._id.toString(), status: submission.status });
  } catch (error) {
    return errorResponse(error);
  }
}
