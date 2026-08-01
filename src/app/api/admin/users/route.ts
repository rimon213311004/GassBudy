import type { NextRequest } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { requireRole } from "@/lib/auth";
import { ok, fail, serialize } from "@/lib/api";

// GET /api/admin/users?role=client&q=&page=1
export async function GET(req: NextRequest) {
  const { error } = await requireRole("admin");
  if (error) return fail(error, error === "Forbidden" ? 403 : 401);

  try {
    await connectDB();
    const sp = req.nextUrl.searchParams;
    const page = Math.max(1, Number(sp.get("page")) || 1);
    const limit = Math.min(100, Math.max(1, Number(sp.get("limit")) || 20));

    const filter: Record<string, unknown> = {};
    if (sp.get("role")) filter.role = sp.get("role");
    if (sp.get("status")) filter.status = sp.get("status");

    const q = sp.get("q");
    if (q) {
      filter.$or = [
        { name: { $regex: q, $options: "i" } },
        { email: { $regex: q, $options: "i" } },
        { company: { $regex: q, $options: "i" } },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .sort({ lastLoginAt: -1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      User.countDocuments(filter),
    ]);

    return ok({
      users: serialize(users),
      total,
      page,
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error("[admin users GET]", err);
    return fail("Could not load users", 500);
  }
}
