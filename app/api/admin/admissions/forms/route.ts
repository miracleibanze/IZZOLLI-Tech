import { ApiError, assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import { requirePermission } from "@/lib/auth/authorization";
import { dynamicFormSchema } from "@/lib/auth/validation";
import { connectToDatabase } from "@/lib/mongodb";
import { writeAuditLog } from "@/lib/auth/audit";
import { DynamicForm } from "@/models/admissions";

export async function GET() {
  try {
    await requirePermission("forms.create");
    await connectToDatabase();
    const items = await DynamicForm.find({ scope: "ADMISSIONS" })
      .sort({ createdAt: -1, version: -1 })
      .lean();
    return successResponse({ items });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const actor = await requirePermission("forms.create");
    const parsed = dynamicFormSchema.safeParse(await readJson(request));
    if (!parsed.success) return errorResponse(parsed.error);
    if (parsed.data.scope !== "ADMISSIONS") {
      throw new ApiError(422, "INVALID_FORM_SCOPE", "This route only creates admissions forms.");
    }
    await connectToDatabase();
    const duplicateIds = new Set(parsed.data.fields.map((field) => field.id));
    if (duplicateIds.size !== parsed.data.fields.length) {
      throw new ApiError(422, "DUPLICATE_FIELD_ID", "Each form field ID must be unique.");
    }
    const latest = await DynamicForm.findOne({ name: parsed.data.name, scope: "ADMISSIONS" })
      .sort({ version: -1 })
      .select("version");
    const form = await DynamicForm.create({
      name: parsed.data.name,
      purpose: parsed.data.purpose,
      scope: "ADMISSIONS",
      status: parsed.data.status ?? "DRAFT",
      version: (latest?.version ?? 0) + 1,
      fields: parsed.data.fields,
    });
    await writeAuditLog({
      actorId: actor._id,
      action: "admissions.form.create",
      targetType: "DynamicForm",
      targetId: form._id,
      after: { name: form.name, status: form.status, version: form.version },
    });
    return successResponse({ form }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
