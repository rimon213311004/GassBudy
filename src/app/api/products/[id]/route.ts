import type { NextRequest } from "next/server";
import connectDB from "@/lib/db";
import Product from "@/models/Product";
import { requireRole } from "@/lib/auth";
import { deleteImage } from "@/lib/cloudinary";
import { ok, fail, serialize } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

/** `id` accepts either a Mongo _id or a slug, so product URLs can be pretty. */
function byIdOrSlug(id: string) {
  return /^[0-9a-fA-F]{24}$/.test(id) ? { _id: id } : { slug: id.toLowerCase() };
}

export async function GET(_req: NextRequest, { params }: Ctx) {
  try {
    await connectDB();
    const { id } = await params;

    const product = await Product.findOneAndUpdate(
      byIdOrSlug(id),
      { $inc: { viewCount: 1 } },
      { new: true }
    )
      .populate("category", "name slug")
      .lean();

    if (!product) return fail("Product not found", 404);
    return ok(serialize(product));
  } catch (err) {
    console.error("[product GET]", err);
    return fail("Could not load product", 500);
  }
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
  const { error } = await requireRole("admin");
  if (error) return fail(error, error === "Forbidden" ? 403 : 401);

  try {
    await connectDB();
    const { id } = await params;
    const body = await req.json();
    delete body._id;

    const product = await Product.findOneAndUpdate(byIdOrSlug(id), body, {
      new: true,
      runValidators: true,
    }).lean();

    if (!product) return fail("Product not found", 404);
    return ok(serialize(product));
  } catch (err) {
    console.error("[product PATCH]", err);
    return fail("Could not update product", 500);
  }
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const { error } = await requireRole("admin");
  if (error) return fail(error, error === "Forbidden" ? 403 : 401);

  try {
    await connectDB();
    const { id } = await params;

    const product = await Product.findOneAndDelete(byIdOrSlug(id)).lean();
    if (!product) return fail("Product not found", 404);

    // Clean up Cloudinary so deleted products don't leave orphaned assets.
    const doc = product as { images?: { publicId?: string }[]; model3d?: { publicId?: string } };
    await Promise.all([
      ...(doc.images ?? []).map((img) => deleteImage(img.publicId)),
      deleteImage(doc.model3d?.publicId),
    ]);

    return ok({ deleted: true });
  } catch (err) {
    console.error("[product DELETE]", err);
    return fail("Could not delete product", 500);
  }
}
