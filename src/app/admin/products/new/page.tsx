import Link from "next/link";
import connectDB from "@/lib/db";
import Category from "@/models/Category";
import ProductForm from "@/components/admin/ProductForm";
import { serialize } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  await connectDB();
  const categories = serialize(
    await Category.find().select("name").sort({ order: 1, name: 1 }).lean()
  ) as unknown as { _id: string; name: string }[];

  return (
    <div className="space-y-6">
      <Link href="/admin/products" className="text-sm font-semibold text-flame-600 hover:underline">
        ← Back to products
      </Link>

      <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-bold text-navy-900">
        Add product
      </h1>

      {categories.length === 0 ? (
        <p className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Create a category first —{" "}
          <Link href="/admin/categories" className="font-semibold underline">
            go to Categories
          </Link>
          .
        </p>
      ) : (
        <ProductForm categories={categories} />
      )}
    </div>
  );
}
