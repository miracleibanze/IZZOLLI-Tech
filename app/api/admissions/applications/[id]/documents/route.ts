import { Types } from "mongoose";
import { ApiError, assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import { requireCurrentPrincipal } from "@/lib/auth/authorization";
import { documentUpdateSchema } from "@/lib/auth/validation";
import { connectToDatabase } from "@/lib/mongodb";
import { AdmissionApplication, ApplicationDocumentChecklist } from "@/models/admissions";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const principal = await requireCurrentPrincipal();
    const { id } = await params;
    if (!Types.ObjectId.isValid(id)) throw new ApiError(400, "INVALID_ID", "Application ID is invalid.");
    await connectToDatabase();
    const application = await AdmissionApplication.findOne({ _id: id, studentId: principal._id }).select("_id");
    if (!application) throw new ApiError(404, "APPLICATION_NOT_FOUND", "Application not found.");
    const items = await ApplicationDocumentChecklist.find({ applicationId: application._id }).sort({ createdAt: 1 }).lean();
    return successResponse({ items });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    assertSameOrigin(request);
    const principal = await requireCurrentPrincipal();
    const { id } = await params;
    if (!Types.ObjectId.isValid(id)) throw new ApiError(400, "INVALID_ID", "Application ID is invalid.");
    const parsed = documentUpdateSchema.safeParse(await readJson(request));
    if (!parsed.success) return errorResponse(parsed.error);
    await connectToDatabase();
    const application = await AdmissionApplication.findOne({ _id: id, studentId: principal._id }).select("_id");
    if (!application) throw new ApiError(404, "APPLICATION_NOT_FOUND", "Application not found.");
    const documentId = new URL(request.url).searchParams.get("documentId");
    if (!documentId || !Types.ObjectId.isValid(documentId)) throw new ApiError(400, "INVALID_ID", "Document ID is required.");
    const document = await ApplicationDocumentChecklist.findOne({ _id: documentId, applicationId: application._id });
    if (!document) throw new ApiError(404, "DOCUMENT_NOT_FOUND", "Document checklist item not found.");
    document.externalUrl = parsed.data.externalUrl || undefined;
    document.providedNote = parsed.data.providedNote;
    document.status = "PROVIDED";
    await document.save();
    return successResponse({ document });
  } catch (error) {
    return errorResponse(error);
  }
}
