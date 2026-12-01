import { Types } from "mongoose";
import { z } from "zod";
import { ApiError, assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import { requirePermission } from "@/lib/auth/authorization";
import { connectToDatabase } from "@/lib/mongodb";
import { CourseModule, Lesson } from "@/models/learning";

const lessonSchema = z.object({
  title: z.string().trim().min(2).max(180),
  summary: z.string().trim().max(1000).optional(),
  textContent: z.string().trim().max(50000).optional(),
  externalResourceLinks: z.array(z.object({
    label: z.string().trim().min(1).max(180),
    url: z.string().trim().url().refine((value) => /^https?:\/\//i.test(value)),
  })).max(100).optional(),
  order: z.number().int().min(0),
  published: z.boolean().optional(),
}).strict();

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    await requirePermission("courses.update");
    const { id } = await params;
    if (!Types.ObjectId.isValid(id)) throw new ApiError(400, "INVALID_ID", "Module ID is invalid.");
    const parsed = lessonSchema.safeParse(await readJson(request));
    if (!parsed.success) return errorResponse(parsed.error);
    await connectToDatabase();
    const module = await CourseModule.findById(id).select("_id");
    if (!module) throw new ApiError(404, "MODULE_NOT_FOUND", "Course module not found.");
    const lesson = await Lesson.create({ moduleId: module._id, ...parsed.data });
    return successResponse({ lesson }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
