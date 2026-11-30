import { ApiError, assertSameOrigin, errorResponse, successResponse } from "@/lib/api";
import { clearSessionCookie } from "@/lib/auth/cookies";
import { hashToken } from "@/lib/auth/crypto";
import { getSessionToken } from "@/lib/auth/session";
import { connectToDatabase } from "@/lib/mongodb";
import { Session } from "@/models/session";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const token = await getSessionToken();
    if (token) {
      await connectToDatabase();
      await Session.updateOne(
        { sessionHash: hashToken(token), revokedAt: null },
        { $set: { revokedAt: new Date() } },
      );
    }

    const response = successResponse({ loggedOut: true });
    clearSessionCookie(response);
    return response;
  } catch (error) {
    if (error instanceof ApiError) {
      return errorResponse(error);
    }
    return errorResponse(error);
  }
}
