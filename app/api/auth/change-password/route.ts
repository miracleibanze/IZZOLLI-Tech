import { ApiError, assertSameOrigin, errorResponse, getRequestIdentity, readJson, successResponse } from "@/lib/api";
import { setSessionCookie } from "@/lib/auth/cookies";
import { changePassword } from "@/lib/auth/auth-service";
import { getCurrentPrincipal, getDashboardPath } from "@/lib/auth/authorization";
import { changePasswordSchema } from "@/lib/auth/validation";
import { getSessionToken } from "@/lib/auth/session";
import { hashToken } from "@/lib/auth/crypto";
import { Session } from "@/models/session";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const principal = await getCurrentPrincipal();
    const currentToken = await getSessionToken();
    if (!principal || !currentToken) {
      throw new ApiError(401, "UNAUTHENTICATED", "Sign in to continue.");
    }

    const parsed = changePasswordSchema.safeParse(await readJson(request));
    if (!parsed.success) {
      return errorResponse(parsed.error);
    }

    const session = await Session.findOne({
      sessionHash: hashToken(currentToken),
      userId: principal._id,
      expiresAt: { $gt: new Date() },
      revokedAt: null,
    });
    if (!session) {
      throw new ApiError(401, "SESSION_INVALID", "Your session has expired.");
    }

    const updatedSession = await changePassword({
      userId: principal._id,
      currentPassword: parsed.data.currentPassword,
      newPassword: parsed.data.newPassword,
      ipAddress: getRequestIdentity(request),
      userAgent: request.headers.get("user-agent") ?? undefined,
    });
    const response = successResponse({
      redirectTo: getDashboardPath(principal),
    });
    setSessionCookie(response, updatedSession.token, updatedSession.expiresAt);
    return response;
  } catch (error) {
    return errorResponse(error);
  }
}
