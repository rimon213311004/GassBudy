import type { NextRequest } from "next/server";
import connectDB from "@/lib/db";
import LoginActivity from "@/models/LoginActivity";
import { requireRole } from "@/lib/auth";
import { ok, fail, serialize } from "@/lib/api";

// GET /api/admin/activity?event=login&success=false&q=&page=1
export async function GET(req: NextRequest) {
  const { error } = await requireRole("admin");
  if (error) return fail(error, error === "Forbidden" ? 403 : 401);

  try {
    await connectDB();
    const sp = req.nextUrl.searchParams;
    const page = Math.max(1, Number(sp.get("page")) || 1);
    const limit = Math.min(100, Math.max(1, Number(sp.get("limit")) || 30));

    const filter: Record<string, unknown> = {};
    if (sp.get("event")) filter.event = sp.get("event");
    if (sp.get("success") === "false") filter.success = false;
    if (sp.get("success") === "true") filter.success = true;
    if (sp.get("role")) filter.role = sp.get("role");
    if (sp.get("q")) filter.email = { $regex: sp.get("q"), $options: "i" };

    const [activity, total] = await Promise.all([
      LoginActivity.find(filter)
        .populate("user", "name email company role status")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      LoginActivity.countDocuments(filter),
    ]);

    return ok({
      activity: serialize(activity),
      total,
      page,
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error("[admin activity GET]", err);
    return fail("Could not load activity", 500);
  }
}
