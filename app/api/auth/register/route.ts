import { NextResponse } from "next/server";
import {
  ApiError,
  assertSameOrigin,
  errorResponse,
  getRequestIdentity,
  readJson,
  successResponse,
} from "@/lib/api";
import { setSessionCookie } from "@/lib/auth/cookies";
import { registerAccount } from "@/lib/auth/auth-service";
import { enforceRateLimit } from "@/lib/auth/rate-limit";
import { registrationSchema } from "@/lib/auth/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const parsed = registrationSchema.safeParse(await readJson(request));
    if (!parsed.success) {
      return errorResponse(parsed.error);
    }

    const ipAddress = getRequestIdentity(request);
    await enforceRateLimit({
      action: "registration-ip",
      identity: ipAddress,
      limit: 10,
      windowMs: 60 * 60 * 1000,
    });

    if (parsed.data.accountType === "STUDENT") {
      await enforceRateLimit({
        action: "invitation-redemption-ip",
        identity: ipAddress,
        limit: 8,
        windowMs: 15 * 60 * 1000,
      });
    }

    const account = await registerAccount(parsed.data, {
      ipAddress,
      userAgent: request.headers.get("user-agent") ?? undefined,
    });
    const response = successResponse(
      { userId: account.userId.toString(), accountType: parsed.data.accountType },
      201,
    );
    setSessionCookie(response, account.token, account.expiresAt);
    return response;
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === 11000
    ) {
      return errorResponse(
        new ApiError(409, "EMAIL_IN_USE", "An account with this email already exists."),
      );
    }
    return errorResponse(error);
  }
}
