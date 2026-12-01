import { Types } from "mongoose";
import { z } from "zod";
import { ApiError, assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import { requirePermission } from "@/lib/auth/authorization";
import { connectToDatabase } from "@/lib/mongodb";
import { writeAuditLog } from "@/lib/auth/audit";
import { Meeting } from "@/models/operations";

const meetingReviewSchema = z.object({
  status: z.enum(["CONFIRMED", "RESCHEDULED", "REJECTED", "CANCELLED"]),
  confirmedStartAt: z.coerce.date().optional(),
  notes: z.string().trim().max(3000).optional(),
}).strict();

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    const actor = await requirePermission("meetings.manage");
    const { id } = await params;
    if (!Types.ObjectId.isValid(id)) throw new ApiError(400, "INVALID_ID", "Meeting ID is invalid.");
    const parsed = meetingReviewSchema.safeParse(await readJson(request));
    if (!parsed.success) return errorResponse(parsed.error);
    await connectToDatabase();
    const meeting = await Meeting.findById(id);
    if (!meeting) throw new ApiError(404, "MEETING_NOT_FOUND", "Meeting not found.");
    if ((parsed.data.status === "CONFIRMED" || parsed.data.status === "RESCHEDULED") && !parsed.data.confirmedStartAt) {
      throw new ApiError(422, "CONFIRMED_TIME_REQUIRED", "A confirmed or rescheduled time is required.");
    }
    if (parsed.data.confirmedStartAt) {
      const conflict = await Meeting.findOne({
        _id: { $ne: meeting._id },
        status: "CONFIRMED",
        confirmedStartAt: {
          $gte: new Date(parsed.data.confirmedStartAt.getTime() - 60 * 60 * 1000),
          $lt: new Date(parsed.data.confirmedStartAt.getTime() + 60 * 60 * 1000),
        },
      }).select("_id");
      if (conflict) throw new ApiError(409, "MEETING_CONFLICT", "The requested time overlaps a confirmed meeting.");
    }
    const before = { status: meeting.status, confirmedStartAt: meeting.confirmedStartAt };
    meeting.status = parsed.data.status;
    if (parsed.data.confirmedStartAt) meeting.confirmedStartAt = parsed.data.confirmedStartAt;
    if (parsed.data.notes) meeting.notes = parsed.data.notes;
    await meeting.save();
    await writeAuditLog({
      actorId: actor._id,
      action: "business.meeting.review",
      targetType: "Meeting",
      targetId: meeting._id,
      before,
      after: { status: meeting.status, confirmedStartAt: meeting.confirmedStartAt },
    });
    return successResponse({ meeting });
  } catch (error) {
    return errorResponse(error);
  }
}
