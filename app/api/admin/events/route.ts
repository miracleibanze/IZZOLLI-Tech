import { ApiError, assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import { requirePermission } from "@/lib/auth/authorization";
import { eventCreateSchema } from "@/lib/auth/validation";
import { connectToDatabase } from "@/lib/mongodb";
import { writeAuditLog } from "@/lib/auth/audit";
import { Event } from "@/models/operations";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const actor = await requirePermission("events.manage");
    const parsed = eventCreateSchema.safeParse(await readJson(request));
    if (!parsed.success) return errorResponse(parsed.error);
    await connectToDatabase();
    const event = await Event.create(parsed.data);
    await writeAuditLog({
      actorId: actor._id,
      action: "event.create",
      targetType: "Event",
      targetId: event._id,
      after: { name: event.name, date: event.date, status: event.status },
    });
    return successResponse({ event }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
