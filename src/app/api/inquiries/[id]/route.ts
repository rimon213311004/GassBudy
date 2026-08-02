import type { NextRequest } from "next/server";
import connectDB from "@/lib/db";
import Inquiry from "@/models/Inquiry";
import { requireRole } from "@/lib/auth";
import { ok, fail, serialize } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

// GET one knock — marks it read on first open.
export async function GET(_req: NextRequest, { params }: Ctx) {
  const { error } = await requireRole("admin");
  if (error) return fail(error, error === "Forbidden" ? 403 : 401);

  await connectDB();
  const { id } = await params;

  const inquiry = await Inquiry.findById(id)
    .populate("user", "name email company phone lastLoginAt loginCount inquiryCount")
    .populate("product", "name slug")
    .lean();

  if (!inquiry) return fail("Inquiry not found", 404);

  if ((inquiry as { status?: string }).status === "new") {
    await Inquiry.findByIdAndUpdate(id, { status: "read", readAt: new Date() });
  }

  return ok(serialize(inquiry));
}

// PATCH — change status/priority, or append a reply.
export async function PATCH(req: NextRequest, { params }: Ctx) {
  const { session, error } = await requireRole("admin");
  if (error || !session) return fail(error || "Not authenticated", 401);

  try {
    await connectDB();
    const { id } = await params;
    const body = await req.json();

    const update: Record<string, unknown> = {};
    if (body.status) update.status = body.status;
    if (body.priority) update.priority = body.priority;
    if (body.assignedTo !== undefined) update.assignedTo = body.assignedTo;

    // Approving/rejecting a quote stamps who decided and when.
    if (body.status === "approved" || body.status === "rejected") {
      update.decidedAt = new Date();
      update.decidedBy = session.sub;
    }

    // Any admin action counts as having seen the knock.
    update.notified = true;

    const ops: Record<string, unknown> = { $set: update };

    if (body.reply?.trim()) {
      ops.$push = {
        replies: {
          body: body.reply.trim(),
          author: session.sub,
          authorName: session.name,
          createdAt: new Date(),
        },
      };
      update.status = body.status || "replied";
    }

    const inquiry = await Inquiry.findByIdAndUpdate(id, ops, { new: true }).lean();
    if (!inquiry) return fail("Inquiry not found", 404);

    return ok(serialize(inquiry));
  } catch (err) {
    console.error("[inquiry PATCH]", err);
    return fail("Could not update inquiry", 500);
  }
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const { error } = await requireRole("admin");
  if (error) return fail(error, error === "Forbidden" ? 403 : 401);

  await connectDB();
  const { id } = await params;

  const deleted = await Inquiry.findByIdAndDelete(id).lean();
  if (!deleted) return fail("Inquiry not found", 404);

  return ok({ deleted: true });
}
