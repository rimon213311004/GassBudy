import type { NextRequest } from "next/server";
import connectDB from "@/lib/db";
import Category from "@/models/Category";
import Product from "@/models/Product";
import { requireRole } from "@/lib/auth";
import { deleteImage } from "@/lib/cloudinary";
import { ok, fail, serialize } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, { params }: Ctx) {
  const { error } = await requireRole("admin");
  if (error) return fail(error, error === "Forbidden" ? 403 : 401);

  try {
    await connectDB();
    const { id } = await params;
    const body = await req.json();
    delete body._id;
    delete body.slug; // slug is the public URL key — never rewrite it silently

    const category = await Category.findByIdAndUpdate(id, body, {
      new: true,
      runValidators: true,
    }).lean();

    if (!category) return fail("Category not found", 404);
    return ok(serialize(category));
  } catch (err) {
    console.error("[category PATCH]", err);
    return fail("Could not update category", 500);
  }
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const { error } = await requireRole("admin");
  if (error) return fail(error, error === "Forbidden" ? 403 : 401);

  try {
    await connectDB();
    const { id } = await params;

    // Refuse to orphan products — the admin must move them first.
    const inUse = await Product.countDocuments({ category: id });
    if (inUse > 0) {
      return fail(
        `This category still has ${inUse} product${inUse === 1 ? "" : "s"}. Move or delete them first.`,
        409
      );
    }

    const category = await Category.findByIdAndDelete(id).lean();
    if (!category) return fail("Category not found", 404);

    await deleteImage((category as { image?: { publicId?: string } }).image?.publicId);

    return ok({ deleted: true });
  } catch (err) {
    console.error("[category DELETE]", err);
    return fail("Could not delete category", 500);
  }
}
