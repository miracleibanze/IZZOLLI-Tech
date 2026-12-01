import { Types } from "mongoose";
import { ApiError, assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import { requirePermission } from "@/lib/auth/authorization";
import { jobStatusSchema } from "@/lib/auth/validation";
import { connectToDatabase } from "@/lib/mongodb";
import { writeAuditLog } from "@/lib/auth/audit";
import { JobApplication } from "@/models/operations";
import { createNotification } from "@/lib/notifications";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    const actor = await requirePermission("jobApplications.review");
    const { id } = await params;
    if (!Types.ObjectId.isValid(id)) throw new ApiError(400, "INVALID_ID", "Application ID is invalid.");
    const parsed = jobStatusSchema.safeParse(await readJson(request));
    if (!parsed.success) return errorResponse(parsed.error);
    await connectToDatabase();
    const application = await JobApplication.findById(id);
    if (!application) throw new ApiError(404, "APPLICATION_NOT_FOUND", "Job application not found.");
    const before = application.status;
    application.status = parsed.data.status;
    application.statusHistory.push({ fromStatus: before, toStatus: parsed.data.status, note: parsed.data.note, changedBy: actor._id, changedAt: new Date() });
    await application.save();
    await writeAuditLog({
      actorId: actor._id,
      action: "job.application.status.update",
      targetType: "JobApplication",
      targetId: application._id,
      before: { status: before },
      after: { status: application.status },
    });
    return successResponse({ application });
  } catch (error) {
    return errorResponse(error);
  }
}
