import { Notification } from "@/models/operations";
import type { Types } from "mongoose";

export async function createNotification({
  recipientId,
  title,
  message,
  resourceType,
  resourceId,
}: {
  recipientId: Types.ObjectId;
  title: string;
  message: string;
  resourceType?: string;
  resourceId?: Types.ObjectId;
}) {
  return Notification.create({
    recipientId,
    title,
    message,
    resourceType,
    resourceId,
  });
}
