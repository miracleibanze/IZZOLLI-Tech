import { Types } from "mongoose";
import { ApiError, assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import { requirePermission } from "@/lib/auth/authorization";
import { workerAssignmentSchema } from "@/lib/auth/validation";
import { connectToDatabase } from "@/lib/mongodb";
import { Event, EventWorkerAssignment } from "@/models/operations";
import { User } from "@/models/user";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    const actor = await requirePermission("events.manage");
    const { id } = await params;
    if (!Types.ObjectId.isValid(id)) throw new ApiError(400, "INVALID_ID", "Event ID is invalid.");
    const parsed = workerAssignmentSchema.safeParse(await readJson(request));
    if (!parsed.success) return errorResponse(parsed.error);
    await connectToDatabase();
    const event = await Event.findById(id).select("_id");
    if (!event) throw new ApiError(404, "EVENT_NOT_FOUND", "Event not found.");
    const worker = await User.findOne({ _id: parsed.data.workerUserId, status: "ACTIVE" }).select("_id");
    if (!worker) throw new ApiError(404, "WORKER_NOT_FOUND", "Active worker not found.");
    const assignment = await EventWorkerAssignment.findOneAndUpdate(
      { eventId: event._id, workerUserId: worker._id },
      { $set: { role: parsed.data.role, shifts: parsed.data.shifts ?? [], assignedBy: actor._id } },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    return successResponse({ assignment }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
