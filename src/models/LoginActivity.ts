import mongoose, { Schema, model, models, type InferSchemaType } from "mongoose";

/**
 * Audit trail of every authentication attempt — this is what the admin
 * dashboard reads for "which user logged in". Failed attempts are recorded
 * too (with `user` null when the email doesn't exist) so brute-force
 * attempts against a real account are visible.
 */
const LoginActivitySchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", default: null, index: true },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    name: { type: String, default: null },
    role: { type: String, enum: ["admin", "client"], default: null },

    event: {
      type: String,
      enum: ["login", "logout", "signup", "failed"],
      default: "login",
      index: true,
    },
    success: { type: Boolean, default: true, index: true },
    reason: { type: String, default: null },

    ip: { type: String, default: "unknown" },
    userAgent: { type: String, default: "unknown" },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

LoginActivitySchema.index({ createdAt: -1 });

export type LoginActivityDoc = InferSchemaType<typeof LoginActivitySchema> & {
  _id: mongoose.Types.ObjectId;
};

export const LoginActivity =
  models.LoginActivity || model("LoginActivity", LoginActivitySchema);
export default LoginActivity;
