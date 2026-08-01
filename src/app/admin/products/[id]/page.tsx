import Link from "next/link";
import { notFound } from "next/navigation";
import connectDB from "@/lib/db";
import Product from "@/models/Product";
import Category from "@/models/Category";
import ProductForm, { type ProductFormValues } from "@/components/admin/ProductForm";
import { serialize } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await connectDB();

  const [doc, categories] = await Promise.all([
    Product.findById(id).lean(),
    Category.find().select("name").sort({ order: 1, name: 1 }).lean(),
  ]);

  if (!doc) notFound();

  // `category` comes back either populated or as a raw id, so it is widened
  // here and normalised to a plain id string below.
  const product = serialize(doc) as unknown as Omit<ProductFormValues, "category"> & {
    category: string | { _id: string } | null;
  };

  const categoryId =
    typeof product.category === "string"
      ? product.category
      : (product.category?._id ?? "");

  return (
    <div className="space-y-6">
      <Link href="/admin/products" className="text-sm font-semibold text-flame-600 hover:underline">
        ← Back to products
      </Link>

      <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-bold text-navy-900">
        Edit product
      </h1>

      <ProductForm
        categories={serialize(categories) as unknown as { _id: string; name: string }[]}
        initial={{
          ...product,
          // `category` may arrive populated or as a raw id — normalise to a string.
          category: categoryId,
        }}
      />
    </div>
  );
}
