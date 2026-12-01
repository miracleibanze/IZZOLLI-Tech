import { model, models, Schema } from "mongoose";
import { INVITATION_SCOPES } from "@/lib/auth/constants";

export { INVITATION_SCOPES } from "@/lib/auth/constants";

const invitationCodeSchema = new Schema(
  {
    codeHash: { type: String, required: true, unique: true, select: false },
    scope: { type: String, enum: INVITATION_SCOPES, required: true },
    maxUses: { type: Number, required: true, min: 1, max: 10000 },
    usedCount: { type: Number, required: true, default: 0, min: 0 },
    expiresAt: { type: Date, required: true },
    revokedAt: { type: Date },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true, strict: "throw" },
);

invitationCodeSchema.index({ scope: 1, expiresAt: 1, revokedAt: 1 });

export const InvitationCode =
  models.InvitationCode || model("InvitationCode", invitationCodeSchema);
