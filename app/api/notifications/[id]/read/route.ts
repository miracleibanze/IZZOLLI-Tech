import { Types } from "mongoose";
import { ApiError, assertSameOrigin, errorResponse, successResponse } from "@/lib/api";
import { requireCurrentPrincipal } from "@/lib/auth/authorization";
import { connectToDatabase } from "@/lib/mongodb";
import { Notification } from "@/models/operations";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    const principal = await requireCurrentPrincipal();
    const { id } = await params;
    if (!Types.ObjectId.isValid(id)) throw new ApiError(400, "INVALID_ID", "Notification ID is invalid.");
    await connectToDatabase();
    const notification = await Notification.findOneAndUpdate(
      { _id: id, recipientId: principal._id, readAt: null },
      { $set: { readAt: new Date() } },
      { new: true },
    );
    if (!notification) throw new ApiError(404, "NOTIFICATION_NOT_FOUND", "Notification not found.");
    return successResponse({ notification });
  } catch (error) {
    return errorResponse(error);
  }
}
