import { Types } from "mongoose";
import { z } from "zod";
import { ApiError, assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import { requirePermission } from "@/lib/auth/authorization";
import { connectToDatabase } from "@/lib/mongodb";
import { Course, CourseModule } from "@/models/learning";

const moduleSchema = z.object({
  title: z.string().trim().min(2).max(180),
  description: z.string().trim().max(3000).optional(),
  order: z.number().int().min(0),
  status: z.enum(["DRAFT", "PUBLISHED"]).optional(),
}).strict();

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    await requirePermission("courses.update");
    const { id } = await params;
    if (!Types.ObjectId.isValid(id)) throw new ApiError(400, "INVALID_ID", "Course ID is invalid.");
    const parsed = moduleSchema.safeParse(await readJson(request));
    if (!parsed.success) return errorResponse(parsed.error);
    await connectToDatabase();
    const course = await Course.findById(id).select("_id");
    if (!course) throw new ApiError(404, "COURSE_NOT_FOUND", "Course not found.");
    const module = await CourseModule.create({ courseId: course._id, ...parsed.data });
    return successResponse({ module }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
