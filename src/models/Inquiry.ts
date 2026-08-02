import mongoose, { Schema, model, models, type InferSchemaType } from "mongoose";

/**
 * A "knock" — every time a client contacts Gas Buddy.
 *
 * Two sources feed this one collection so the admin has a single inbox:
 *  - `contact`  : the public contact form (visitor may be logged out → `user` null)
 *  - `product`  : "Request a quote" from a product page
 *  - `service`  : service-page enquiry
 * When the sender is logged in, `user` links the knock back to their account,
 * which is what powers "which client knocked" in the dashboard.
 */
const ReplySchema = new Schema(
  {
    body: { type: String, required: true, trim: true },
    author: { type: Schema.Types.ObjectId, ref: "User", required: true },
    authorName: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const InquirySchema = new Schema(
  {
    // Who knocked
    user: { type: Schema.Types.ObjectId, ref: "User", default: null, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    phone: { type: String, trim: true },
    company: { type: String, trim: true },

    // What they knocked about
    source: {
      type: String,
      // "ceo" is login-gated — see src/lib/access.ts
      enum: ["contact", "product", "service", "quote", "ceo"],
      default: "contact",
      index: true,
    },
    subject: { type: String, trim: true },
    message: { type: String, required: true, trim: true },
    product: { type: Schema.Types.ObjectId, ref: "Product", default: null },
    productName: { type: String, default: null },

    // Handling
    status: {
      type: String,
      enum: ["new", "read", "replied", "approved", "rejected", "closed", "spam"],
      default: "new",
      index: true,
    },
    /** Set when an admin approves/rejects a quote request. */
    decidedAt: { type: Date, default: null },
    decidedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
    /** Cleared once an admin has seen this knock in the notification tray. */
    notified: { type: Boolean, default: false, index: true },
    priority: {
      type: String,
      enum: ["low", "normal", "high"],
      default: "normal",
    },
    assignedTo: { type: Schema.Types.ObjectId, ref: "User", default: null },
    replies: { type: [ReplySchema], default: [] },
    readAt: { type: Date, default: null },

    // Provenance
    ip: { type: String },
    userAgent: { type: String },
    pageUrl: { type: String },
  },
  { timestamps: true }
);

InquirySchema.index({ status: 1, createdAt: -1 });

export type InquiryDoc = InferSchemaType<typeof InquirySchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Inquiry = models.Inquiry || model("Inquiry", InquirySchema);
export default Inquiry;
