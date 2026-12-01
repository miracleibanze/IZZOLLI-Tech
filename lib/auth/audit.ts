import { AuditLog } from "@/models/audit-log";
import type { Types } from "mongoose";
import type { ClientSession } from "mongoose";

export async function writeAuditLog({
  actorId,
  action,
  targetType,
  targetId,
  before,
  after,
  metadata,
  session,
}: {
  actorId: Types.ObjectId;
  action: string;
  targetType: string;
  targetId: Types.ObjectId;
  before?: unknown;
  after?: unknown;
  metadata?: unknown;
  session?: ClientSession;
}) {
  const audit = {
    actorId,
    action,
    targetType,
    targetId,
    before,
    after,
    metadata,
  };
  if (session) {
    await AuditLog.create([audit], { session });
  } else {
    await AuditLog.create(audit);
  }
}
