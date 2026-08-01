import type { NextRequest } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import Inquiry from "@/models/Inquiry";
import LoginActivity from "@/models/LoginActivity";
import { requireRole } from "@/lib/auth";
import { ok, fail, serialize } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

/** One client's full picture: profile + their knocks + their login history. */
export async function GET(_req: NextRequest, { params }: Ctx) {
  const { error } = await requireRole("admin");
  if (error) return fail(error, error === "Forbidden" ? 403 : 401);

  await connectDB();
  const { id } = await params;

  const user = await User.findById(id).lean();
  if (!user) return fail("User not found", 404);

  const email = (user as unknown as { email: string }).email;

  const [inquiries, logins] = await Promise.all([
    // Match by id OR email so knocks sent before they registered still show.
    Inquiry.find({ $or: [{ user: id }, { email }] }).sort({ createdAt: -1 }).limit(50).lean(),
    LoginActivity.find({ $or: [{ user: id }, { email }] }).sort({ createdAt: -1 }).limit(50).lean(),
  ]);

  return ok(serialize({ user, inquiries, logins }));
}

// PATCH — change role or suspend/reactivate an account.
export async function PATCH(req: NextRequest, { params }: Ctx) {
  const { session, error } = await requireRole("admin");
  if (error || !session) return fail(error || "Not authenticated", 401);

  try {
    await connectDB();
    const { id } = await params;
    const body = await req.json();

    if (id === session.sub && (body.role === "client" || body.status === "suspended")) {
      return fail("You cannot demote or suspend your own admin account", 400);
    }

    const update: Record<string, unknown> = {};
    if (body.role && ["admin", "client"].includes(body.role)) update.role = body.role;
    if (body.status && ["active", "suspended"].includes(body.status)) update.status = body.status;
    if (body.name) update.name = body.name;
    if (body.company !== undefined) update.company = body.company;
    if (body.phone !== undefined) update.phone = body.phone;

    const user = await User.findByIdAndUpdate(id, update, { new: true }).lean();
    if (!user) return fail("User not found", 404);

    return ok(serialize(user));
  } catch (err) {
    console.error("[admin user PATCH]", err);
    return fail("Could not update user", 500);
  }
}
