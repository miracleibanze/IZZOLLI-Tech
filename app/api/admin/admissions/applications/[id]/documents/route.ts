import { Types } from "mongoose";
import { ApiError, assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import { requirePermission } from "@/lib/auth/authorization";
import { documentChecklistSchema } from "@/lib/auth/validation";
import { connectToDatabase } from "@/lib/mongodb";
import { writeAuditLog } from "@/lib/auth/audit";
import { AdmissionApplication, ApplicationDocumentChecklist } from "@/models/admissions";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    assertSameOrigin(request);
    const actor = await requirePermission("applications.update");
    const { id } = await params;
    if (!Types.ObjectId.isValid(id)) throw new ApiError(400, "INVALID_ID", "Application ID is invalid.");
    const parsed = documentChecklistSchema.safeParse(await readJson(request));
    if (!parsed.success) return errorResponse(parsed.error);
    await connectToDatabase();
    const application = await AdmissionApplication.findById(id).select("_id");
    if (!application) throw new ApiError(404, "APPLICATION_NOT_FOUND", "Application not found.");
    const document = await ApplicationDocumentChecklist.create({
      applicationId: application._id,
      label: parsed.data.label,
      instructions: parsed.data.instructions,
      status: "REQUIRED",
    });
    await writeAuditLog({
      actorId: actor._id,
      action: "admissions.document.require",
      targetType: "ApplicationDocumentChecklist",
      targetId: document._id,
      after: { applicationId: application._id, label: document.label, status: document.status },
    });
    return successResponse({ document }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
