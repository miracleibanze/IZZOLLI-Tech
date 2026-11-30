import { cookies } from "next/headers";
import { connectToDatabase } from "@/lib/mongodb";
import { hashToken } from "@/lib/auth/crypto";
import { Session } from "@/models/session";
import type { UserDocument } from "@/models/user";

export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 14;

export function getSessionCookieName(): string {
  const cookieName = process.env.AUTH_COOKIE_NAME || "izzolli_session";
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(cookieName)) {
    throw new Error("AUTH_COOKIE_NAME contains unsupported characters.");
  }
  return cookieName;
}

export async function getSessionToken(): Promise<string | null> {
  return (await cookies()).get(getSessionCookieName())?.value ?? null;
}

export async function findSessionUser(token: string): Promise<UserDocument | null> {
  await connectToDatabase();
  const session = await Session.findOne({
    sessionHash: hashToken(token),
    expiresAt: { $gt: new Date() },
    revokedAt: null,
  }).populate<{ userId: UserDocument | null }>({
    path: "userId",
    select: "fullName email phone accountType memberships roles status mustChangePassword",
    populate: { path: "roles", select: "name permissions" },
  });

  if (!session?.userId || session.userId.status !== "ACTIVE") {
    return null;
  }

  return session.userId;
}
