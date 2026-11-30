import {
  assertSameOrigin,
  errorResponse,
  getRequestIdentity,
  readJson,
  successResponse,
} from "@/lib/api";
import { setSessionCookie } from "@/lib/auth/cookies";
import { authenticateWithPassword } from "@/lib/auth/auth-service";
import { getDashboardPath } from "@/lib/auth/authorization";
import { enforceRateLimit } from "@/lib/auth/rate-limit";
import { loginSchema } from "@/lib/auth/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const parsed = loginSchema.safeParse(await readJson(request));
    if (!parsed.success) {
      return errorResponse(parsed.error);
    }

    const ipAddress = getRequestIdentity(request);
    await Promise.all([
      enforceRateLimit({
        action: "login-ip",
        identity: ipAddress,
        limit: 30,
        windowMs: 15 * 60 * 1000,
      }),
      enforceRateLimit({
        action: "login-email",
        identity: parsed.data.email,
        limit: 10,
        windowMs: 15 * 60 * 1000,
      }),
    ]);

    const result = await authenticateWithPassword(
      parsed.data.email,
      parsed.data.password,
      {
        ipAddress,
        userAgent: request.headers.get("user-agent") ?? undefined,
      },
    );
    const response = successResponse({
      user: {
        id: result.user._id.toString(),
        fullName: result.user.fullName,
        email: result.user.email,
        accountType: result.user.accountType,
        memberships: result.user.memberships,
        mustChangePassword: result.user.mustChangePassword,
      },
      redirectTo: getDashboardPath(result.user),
    });
    setSessionCookie(response, result.session.token, result.session.expiresAt);
    return response;
  } catch (error) {
    return errorResponse(error);
  }
}
