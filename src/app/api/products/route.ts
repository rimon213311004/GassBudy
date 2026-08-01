import type { NextRequest } from "next/server";
import connectDB from "@/lib/db";
import Product from "@/models/Product";
import Category from "@/models/Category";
import { requireRole } from "@/lib/auth";
import { ok, fail, serialize, slugify } from "@/lib/api";

// GET /api/products?category=slug&featured=1&q=&page=1&limit=12
export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const sp = req.nextUrl.searchParams;

    const page = Math.max(1, Number(sp.get("page")) || 1);
    const limit = Math.min(60, Math.max(1, Number(sp.get("limit")) || 12));

    const filter: Record<string, unknown> = { isActive: true };

    const categorySlug = sp.get("category");
    if (categorySlug) {
      const cat = await Category.findOne({ slug: categorySlug }).select("_id").lean();
      if (!cat) return ok({ products: [], total: 0, page, pages: 0 });
      filter.category = (cat as { _id: unknown })._id;
    }

    if (sp.get("featured") === "1") filter.isFeatured = true;
    if (sp.get("brand")) filter.brand = sp.get("brand");

    const q = sp.get("q");
    if (q) filter.name = { $regex: q, $options: "i" };

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate("category", "name slug")
        .sort({ order: 1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter),
    ]);

    return ok({
      products: serialize(products),
      total,
      page,
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error("[products GET]", err);
    return fail("Could not load products", 500);
  }
}

// POST /api/products  (admin)
export async function POST(req: NextRequest) {
  const { error } = await requireRole("admin");
  if (error) return fail(error, error === "Forbidden" ? 403 : 401);

  try {
    await connectDB();
    const body = await req.json();

    if (!body.name?.trim()) return fail("Product name is required");
    if (!body.category) return fail("Category is required");

    let slug = body.slug?.trim() || slugify(body.name);
    // Slug is unique — suffix on collision rather than rejecting the save.
    if (await Product.findOne({ slug })) slug = `${slug}-${Date.now().toString(36)}`;

    const product = await Product.create({ ...body, slug });
    return ok(serialize(product), 201);
  } catch (err) {
    console.error("[products POST]", err);
    return fail("Could not create product", 500);
  }
}
