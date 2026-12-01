import { errorResponse, successResponse } from "@/lib/api";
import { requireCurrentPrincipal } from "@/lib/auth/authorization";
import { connectToDatabase } from "@/lib/mongodb";
import { Notification } from "@/models/operations";

export async function GET(request: Request) {
  try {
    const principal = await requireCurrentPrincipal();
    await connectToDatabase();
    const url = new URL(request.url);
    const unreadOnly = url.searchParams.get("unread") === "true";
    const filter: Record<string, unknown> = { recipientId: principal._id };
    if (unreadOnly) filter.readAt = null;
    const items = await Notification.find(filter).sort({ createdAt: -1 }).limit(100).lean();
    return successResponse({ items });
  } catch (error) {
    return errorResponse(error);
  }
}
