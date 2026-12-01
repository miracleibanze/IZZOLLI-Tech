import { model, models, Schema } from "mongoose";
import { PERMISSIONS } from "@/lib/auth/permissions";

const permissionSchema = new Schema(
  {
    key: {
      type: String,
      enum: PERMISSIONS,
      required: true,
      unique: true,
    },
    description: { type: String, required: true, maxlength: 180 },
  },
  { timestamps: true, strict: "throw" },
);

export const Permission =
  models.Permission || model("Permission", permissionSchema);
