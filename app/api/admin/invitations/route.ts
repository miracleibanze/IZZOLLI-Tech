import { Types } from "mongoose";
import {
  ApiError,
  assertSameOrigin,
  errorResponse,
  readJson,
  successResponse,
} from "@/lib/api";
import { writeAuditLog } from "@/lib/auth/audit";
import { requirePermission } from "@/lib/auth/authorization";
import { createInvitationCode } from "@/lib/auth/invitations";
import { hashToken } from "@/lib/auth/crypto";
import { createInvitationSchema } from "@/lib/auth/validation";
import { connectToDatabase } from "@/lib/mongodb";
import { InvitationCode } from "@/models/invitation-code";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const actor = await requirePermission("invitationCodes.manage");
    await connectToDatabase();
    const url = new URL(request.url);
    const page = Math.max(1, Number(url.searchParams.get("page")) || 1);
    const limit = Math.min(100, Math.max(1, Number(url.searchParams.get("limit")) || 25));
    const [items, total] = await Promise.all([
      InvitationCode.find()
        .select("scope maxUses usedCount expiresAt revokedAt createdAt")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      InvitationCode.countDocuments(),
    ]);

    return successResponse({
      items: items.map((item) => ({
        id: item._id.toString(),
        scope: item.scope,
        maxUses: item.maxUses,
        usedCount: item.usedCount,
        expiresAt: item.expiresAt,
        revokedAt: item.revokedAt,
        createdAt: item.createdAt,
      })),
      pagination: { page, limit, total },
      requestedBy: actor._id.toString(),
    });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const actor = await requirePermission("invitationCodes.create");
    const parsed = createInvitationSchema.safeParse(await readJson(request));
    if (!parsed.success) {
      return errorResponse(parsed.error);
    }

    await connectToDatabase();
    const code = createInvitationCode();
    const invitation = await InvitationCode.create({
      codeHash: hashToken(code),
      scope: parsed.data.scope,
      maxUses: parsed.data.maxUses,
      expiresAt: parsed.data.expiresAt,
      createdBy: actor._id,
    });

    try {
      await writeAuditLog({
        actorId: actor._id,
        action: "invitation.create",
        targetType: "InvitationCode",
        targetId: invitation._id,
        after: {
          scope: invitation.scope,
          maxUses: invitation.maxUses,
          expiresAt: invitation.expiresAt,
        },
      });
    } catch (error) {
      await InvitationCode.deleteOne({ _id: invitation._id });
      throw error;
    }

    return successResponse(
      {
        id: invitation._id.toString(),
        code,
        scope: invitation.scope,
        maxUses: invitation.maxUses,
        expiresAt: invitation.expiresAt,
        warning: "This code is shown once. Store it securely.",
      },
      201,
    );
  } catch (error) {
    return errorResponse(error);
  }
}
