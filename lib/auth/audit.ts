import { AuditLog } from "@/models/audit-log";
import type { Types } from "mongoose";

export async function writeAuditLog({
  actorId,
  action,
  targetType,
  targetId,
  before,
  after,
  metadata,
}: {
  actorId: Types.ObjectId;
  action: string;
  targetType: string;
  targetId: Types.ObjectId;
  before?: unknown;
  after?: unknown;
  metadata?: unknown;
}) {
  await AuditLog.create({
    actorId,
    action,
    targetType,
    targetId,
    before,
    after,
    metadata,
  });
}
