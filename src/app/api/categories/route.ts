import type { NextRequest } from "next/server";
import connectDB from "@/lib/db";
import Category from "@/models/Category";
import Product from "@/models/Product";
import { requireRole } from "@/lib/auth";
import { ok, fail, serialize, slugify } from "@/lib/api";

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const withCounts = req.nextUrl.searchParams.get("withCounts") === "1";

    const categories = await Category.find({ isActive: true })
      .sort({ order: 1, name: 1 })
      .lean();

    if (!withCounts) return ok(serialize(categories));

    const counts = await Product.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: "$category", count: { $sum: 1 } } },
    ]);
    const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

    return ok(
      serialize(
        categories.map((c) => ({
          ...c,
          productCount: countMap.get(String((c as { _id: unknown })._id)) ?? 0,
        }))
      )
    );
  } catch (err) {
    console.error("[categories GET]", err);
    return fail("Could not load categories", 500);
  }
}

export async function POST(req: NextRequest) {
  const { error } = await requireRole("admin");
  if (error) return fail(error, error === "Forbidden" ? 403 : 401);

  try {
    await connectDB();
    const body = await req.json();
    if (!body.name?.trim()) return fail("Category name is required");

    let slug = body.slug?.trim() || slugify(body.name);
    if (await Category.findOne({ slug })) return fail("That category already exists", 409);

    const category = await Category.create({ ...body, slug });
    return ok(serialize(category), 201);
  } catch (err) {
    console.error("[categories POST]", err);
    return fail("Could not create category", 500);
  }
}
