import { ApiError, assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import { requirePermission } from "@/lib/auth/authorization";
import { interviewCreateSchema } from "@/lib/auth/validation";
import { connectToDatabase } from "@/lib/mongodb";
import { writeAuditLog } from "@/lib/auth/audit";
import { Interview, JobApplication } from "@/models/operations";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const actor = await requirePermission("jobApplications.review");
    const parsed = interviewCreateSchema.safeParse(await readJson(request));
    if (!parsed.success) return errorResponse(parsed.error);
    await connectToDatabase();
    const application = await JobApplication.findById(parsed.data.applicationId).select("_id");
    if (!application) throw new ApiError(404, "APPLICATION_NOT_FOUND", "Job application not found.");
    const interview = await Interview.create({
      applicationId: application._id,
      scheduledAt: parsed.data.scheduledAt,
      format: parsed.data.format,
      locationOrLink: parsed.data.locationOrLink,
      interviewers: [],
      notes: parsed.data.notes,
    });
    application.status = "INTERVIEW";
    application.statusHistory.push({ toStatus: "INTERVIEW", note: "Interview scheduled", changedBy: actor._id, changedAt: new Date() });
    await application.save();
    await writeAuditLog({
      actorId: actor._id,
      action: "job.application.interview.schedule",
      targetType: "Interview",
      targetId: interview._id,
      after: { applicationId: application._id, scheduledAt: interview.scheduledAt },
    });
    return successResponse({ interview }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
