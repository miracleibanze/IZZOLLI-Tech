import { model, models, Schema } from "mongoose";

const rateLimitSchema = new Schema(
  {
    bucket: { type: String, required: true, unique: true },
    count: { type: Number, required: true, default: 0 },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
  },
  { timestamps: true, strict: "throw" },
);

export const RateLimit = models.RateLimit || model("RateLimit", rateLimitSchema);
