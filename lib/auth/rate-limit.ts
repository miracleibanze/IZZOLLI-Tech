import { connectToDatabase } from "@/lib/mongodb";
import { hashRateLimitKey } from "@/lib/auth/crypto";
import { RateLimit } from "@/models/rate-limit";

export async function enforceRateLimit({
  action,
  identity,
  limit,
  windowMs,
}: {
  action: string;
  identity: string;
  limit: number;
  windowMs: number;
}): Promise<void> {
  await connectToDatabase();

  const currentTime = Date.now();
  const windowStart = Math.floor(currentTime / windowMs) * windowMs;
  const bucket = hashRateLimitKey(
    `${action}:${identity}:${Math.floor(currentTime / windowMs)}`,
  );
  const expiresAt = new Date(windowStart + windowMs);
  const record = await RateLimit.findOneAndUpdate(
    { bucket },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt } },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  ).select("count");

  if (record.count > limit) {
    throw new RateLimitError();
  }
}

export class RateLimitError extends Error {
  constructor() {
    super("Too many requests. Please try again later.");
    this.name = "RateLimitError";
  }
}
