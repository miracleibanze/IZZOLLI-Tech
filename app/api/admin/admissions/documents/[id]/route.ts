import { Types } from "mongoose";
import { ApiError, assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import { requirePermission } from "@/lib/auth/authorization";
import { documentReviewSchema } from "@/lib/auth/validation";
import { connectToDatabase } from "@/lib/mongodb";
import { writeAuditLog } from "@/lib/auth/audit";
import { ApplicationDocumentChecklist } from "@/models/admissions";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    assertSameOrigin(request);
    const actor = await requirePermission("applications.review");
    const { id } = await params;
    if (!Types.ObjectId.isValid(id)) throw new ApiError(400, "INVALID_ID", "Document ID is invalid.");
    const parsed = documentReviewSchema.safeParse(await readJson(request));
    if (!parsed.success) return errorResponse(parsed.error);
    await connectToDatabase();
    const document = await ApplicationDocumentChecklist.findById(id);
    if (!document) throw new ApiError(404, "DOCUMENT_NOT_FOUND", "Document checklist item not found.");
    const beforeStatus = document.status;
    document.status = parsed.data.status;
    if (parsed.data.providedNote) document.providedNote = parsed.data.providedNote;
    document.reviewedBy = actor._id;
    document.reviewedAt = new Date();
    await document.save();
    await writeAuditLog({
      actorId: actor._id,
      action: "admissions.document.review",
      targetType: "ApplicationDocumentChecklist",
      targetId: document._id,
      before: { status: beforeStatus },
      after: { status: document.status, providedNote: document.providedNote },
    });
    return successResponse({ document });
  } catch (error) {
    return errorResponse(error);
  }
}
