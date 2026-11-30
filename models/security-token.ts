import { model, models, Schema } from "mongoose";

function createSecurityTokenSchema() {
  const schema = new Schema(
    {
      userId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true,
      },
      tokenHash: { type: String, required: true, unique: true, select: false },
      expiresAt: { type: Date, required: true, index: { expires: 0 } },
      usedAt: { type: Date },
    },
    { timestamps: true, strict: "throw" },
  );
  return schema;
}

export const PasswordResetToken =
  models.PasswordResetToken ||
  model("PasswordResetToken", createSecurityTokenSchema());

export const EmailVerificationToken =
  models.EmailVerificationToken ||
  model("EmailVerificationToken", createSecurityTokenSchema());
