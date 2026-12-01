import { ApiError, assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import { requirePermission } from "@/lib/auth/authorization";
import { courseCreateSchema } from "@/lib/auth/validation";
import { connectToDatabase } from "@/lib/mongodb";
import { writeAuditLog } from "@/lib/auth/audit";
import { Course } from "@/models/learning";

export async function GET() {
  try {
    await requirePermission("courses.update");
    await connectToDatabase();
    const items = await Course.find().sort({ title: 1 }).lean();
    return successResponse({ items });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const actor = await requirePermission("courses.create");
    const parsed = courseCreateSchema.safeParse(await readJson(request));
    if (!parsed.success) return errorResponse(parsed.error);
    await connectToDatabase();
    const course = await Course.create(parsed.data);
    await writeAuditLog({
      actorId: actor._id,
      action: "course.create",
      targetType: "Course",
      targetId: course._id,
      after: { title: course.title, slug: course.slug, status: course.status },
    });
    return successResponse({ course }, 201);
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === 11000) {
      return errorResponse(new ApiError(409, "COURSE_SLUG_EXISTS", "A course with this slug already exists."));
    }
    return errorResponse(error);
  }
}
