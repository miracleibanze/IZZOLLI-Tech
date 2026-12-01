import { Types } from "mongoose";
import { z } from "zod";
import { ApiError, assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import { requirePermission } from "@/lib/auth/authorization";
import { connectToDatabase } from "@/lib/mongodb";
import { writeAuditLog } from "@/lib/auth/audit";
import { DynamicForm } from "@/models/admissions";

const publishSchema = z.object({
  status: z.enum(["PUBLISHED", "ARCHIVED"]),
}).strict();

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    assertSameOrigin(request);
    const actor = await requirePermission("forms.publish");
    const { id } = await params;
    if (!Types.ObjectId.isValid(id)) throw new ApiError(400, "INVALID_ID", "Form ID is invalid.");
    const parsed = publishSchema.safeParse(await readJson(request));
    if (!parsed.success) return errorResponse(parsed.error);
    await connectToDatabase();
    const form = await DynamicForm.findById(id);
    if (!form) throw new ApiError(404, "FORM_NOT_FOUND", "Form not found.");
    if (form.status === "PUBLISHED" && parsed.data.status !== "ARCHIVED") {
      throw new ApiError(409, "FORM_IMMUTABLE", "Published form definitions cannot be modified.");
    }
    const beforeStatus = form.status;
    form.status = parsed.data.status;
    await form.save();
    await writeAuditLog({
      actorId: actor._id,
      action: "admissions.form.status.update",
      targetType: "DynamicForm",
      targetId: form._id,
      before: { status: beforeStatus },
      after: { status: form.status, version: form.version },
    });
    return successResponse({ form });
  } catch (error) {
    return errorResponse(error);
  }
}
