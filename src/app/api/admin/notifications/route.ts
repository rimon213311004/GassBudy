import type { NextRequest } from "next/server";
import connectDB from "@/lib/db";
import Inquiry from "@/models/Inquiry";
import LoginActivity from "@/models/LoginActivity";
import { requireRole } from "@/lib/auth";
import { ok, fail, serialize } from "@/lib/api";

export const dynamic = "force-dynamic";

/**
 * Polled by the admin notification bell.
 * Returns unseen knocks plus the counts the tray badges render from.
 */
export async function GET() {
  const { error } = await requireRole("admin");
  if (error) return fail(error, error === "Forbidden" ? 403 : 401);

  try {
    await connectDB();
    const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const [unseen, recent, counts, logins24h] = await Promise.all([
      Inquiry.countDocuments({ notified: false }),
      Inquiry.find({ notified: false })
        .populate("user", "name email company")
        .sort({ createdAt: -1 })
        .limit(12)
        .lean(),
      Inquiry.aggregate([{ $group: { _id: "$status", n: { $sum: 1 } } }]),
      LoginActivity.countDocuments({
        event: { $in: ["login", "signup"] },
        success: true,
        createdAt: { $gte: since24h },
      }),
    ]);

    const byStatus: Record<string, number> = {};
    for (const c of counts) byStatus[c._id as string] = c.n as number;

    return ok({
      unseen,
      recent: serialize(recent),
      byStatus,
      pendingQuotes: await Inquiry.countDocuments({
        source: { $in: ["product", "quote"] },
        status: { $in: ["new", "read", "replied"] },
      }),
      logins24h,
    });
  } catch (err) {
    console.error("[admin notifications GET]", err);
    return fail("Could not load notifications", 500);
  }
}

/** POST — mark knocks as seen. Body: { ids?: string[] } (all if omitted). */
export async function POST(req: NextRequest) {
  const { error } = await requireRole("admin");
  if (error) return fail(error, error === "Forbidden" ? 403 : 401);

  try {
    await connectDB();
    const body = await req.json().catch(() => ({}));

    const filter =
      Array.isArray(body?.ids) && body.ids.length
        ? { _id: { $in: body.ids } }
        : { notified: false };

    const res = await Inquiry.updateMany(filter, { $set: { notified: true } });
    return ok({ marked: res.modifiedCount });
  } catch (err) {
    console.error("[admin notifications POST]", err);
    return fail("Could not update notifications", 500);
  }
}
