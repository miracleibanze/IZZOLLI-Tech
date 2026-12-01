import { z } from "zod";
import { assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import { requirePermission } from "@/lib/auth/authorization";
import { connectToDatabase } from "@/lib/mongodb";
import { Announcement } from "@/models/learning";

const announcementSchema = z.object({
  title: z.string().trim().min(2).max(180),
  body: z.string().trim().min(3).max(10000),
  targets: z.array(z.record(z.string(), z.unknown())).max(100).optional(),
  publishAt: z.coerce.date().optional(),
  expiresAt: z.coerce.date().optional(),
}).strict();

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const actor = await requirePermission("courses.update");
    const parsed = announcementSchema.safeParse(await readJson(request));
    if (!parsed.success) return errorResponse(parsed.error);
    await connectToDatabase();
    const announcement = await Announcement.create({
      title: parsed.data.title,
      body: parsed.data.body,
      authorId: actor._id,
      targets: parsed.data.targets ?? [],
      publishAt: parsed.data.publishAt,
      expiresAt: parsed.data.expiresAt,
    });
    return successResponse({ announcement }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
