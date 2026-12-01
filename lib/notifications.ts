import { Notification } from "@/models/operations";
import type { Types } from "mongoose";
import type { ClientSession } from "mongoose";

export async function createNotification({
  recipientId,
  title,
  message,
  resourceType,
  resourceId,
  session,
}: {
  recipientId: Types.ObjectId;
  title: string;
  message: string;
  resourceType?: string;
  resourceId?: Types.ObjectId;
  session?: ClientSession;
}) {
  const notification = {
    recipientId,
    title,
    message,
    resourceType,
    resourceId,
  };
  if (session) {
    const [created] = await Notification.create([notification], { session });
    return created;
  }
  return Notification.create(notification);
}
