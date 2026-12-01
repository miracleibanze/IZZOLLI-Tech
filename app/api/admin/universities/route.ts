import { Types } from "mongoose";
import { ApiError, assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import { requirePermission } from "@/lib/auth/authorization";
import { universityCreateSchema } from "@/lib/auth/validation";
import { connectToDatabase } from "@/lib/mongodb";
import { writeAuditLog } from "@/lib/auth/audit";
import { University } from "@/models/admissions";

export async function GET() {
  try {
    await requirePermission("universities.update");
    await connectToDatabase();
    const items = await University.find().sort({ name: 1 }).lean();
    return successResponse({ items });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const actor = await requirePermission("universities.create");
    const parsed = universityCreateSchema.safeParse(await readJson(request));
    if (!parsed.success) return errorResponse(parsed.error);
    await connectToDatabase();
    const university = await University.create(parsed.data);
    await writeAuditLog({
      actorId: actor._id,
      action: "university.create",
      targetType: "University",
      targetId: university._id,
      after: parsed.data,
    });
    return successResponse({ university }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
