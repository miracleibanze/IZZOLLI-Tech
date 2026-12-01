import { Types } from "mongoose";
import { ApiError, assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import { requirePermission } from "@/lib/auth/authorization";
import { eventTaskSchema } from "@/lib/auth/validation";
import { connectToDatabase } from "@/lib/mongodb";
import { Event, EventTask } from "@/models/operations";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    await requirePermission("events.manage");
    const { id } = await params;
    if (!Types.ObjectId.isValid(id)) throw new ApiError(400, "INVALID_ID", "Event ID is invalid.");
    const parsed = eventTaskSchema.safeParse(await readJson(request));
    if (!parsed.success) return errorResponse(parsed.error);
    await connectToDatabase();
    const event = await Event.findById(id).select("_id");
    if (!event) throw new ApiError(404, "EVENT_NOT_FOUND", "Event not found.");
    const task = await EventTask.create({
      eventId: event._id,
      title: parsed.data.title,
      description: parsed.data.description,
      assignees: parsed.data.assigneeIds?.map((value) => new Types.ObjectId(value)) ?? [],
      dueAt: parsed.data.dueAt,
    });
    return successResponse({ task }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
