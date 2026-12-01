import { z } from "zod";
import { assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import { requirePermission } from "@/lib/auth/authorization";
import { connectToDatabase } from "@/lib/mongodb";
import { Announcement } from "@/models/learning";
import { Enrollment } from "@/models/learning";
import { User } from "@/models/user";
import { Notification } from "@/models/operations";
import { Types } from "mongoose";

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
    const targets = parsed.data.targets ?? [];
    const recipientIds = new Set<string>();
    for (const target of targets) {
      if (target.type === "ALL") {
        const users = await User.find({ status: "ACTIVE" }).select("_id").lean();
        users.forEach((user) => recipientIds.add(String(user._id)));
      } else if (target.type === "TRAINING_STUDENTS") {
        const users = await User.find({ accountType: "STUDENT", memberships: "TRAINING", status: "ACTIVE" }).select("_id").lean();
        users.forEach((user) => recipientIds.add(String(user._id)));
      } else if (target.type === "COURSE" && typeof target.courseId === "string") {
        if (Types.ObjectId.isValid(target.courseId)) {
          const enrollments = await Enrollment.find({ courseId: target.courseId }).select("studentId").lean();
          enrollments.forEach((enrollment) => recipientIds.add(String(enrollment.studentId)));
        }
      }
    }
    if (targets.length === 0) {
      const users = await User.find({ status: "ACTIVE" }).select("_id").lean();
      users.forEach((user) => recipientIds.add(String(user._id)));
    }
    await Notification.insertMany(
      [...recipientIds].map((recipientId) => ({
        recipientId: new Types.ObjectId(recipientId),
        title: announcement.title,
        message: announcement.body,
        resourceType: "Announcement",
        resourceId: announcement._id,
      })),
      { ordered: false },
    );
    return successResponse({ announcement }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
