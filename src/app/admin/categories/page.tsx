import connectDB from "@/lib/db";
import Category from "@/models/Category";
import Product from "@/models/Product";
import CategoryManager from "@/components/admin/CategoryManager";
import { serialize } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  await connectDB();

  const [categories, counts] = await Promise.all([
    Category.find().sort({ order: 1, name: 1 }).lean(),
    Product.aggregate([{ $group: { _id: "$category", n: { $sum: 1 } } }]),
  ]);

  const countMap = new Map(counts.map((c) => [String(c._id), c.n as number]));

  const rows = (serialize(categories) as unknown as {
    _id: string;
    name: string;
    slug: string;
    description?: string;
    order: number;
    isActive: boolean;
    image?: { url?: string; publicId?: string } | null;
  }[]).map((c) => ({ ...c, productCount: countMap.get(c._id) ?? 0 }));

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-bold text-navy-900">
          Categories
        </h1>
        <p className="mt-1 text-sm text-steel-500">
          These become the columns of the Products mega-menu. Order controls their position.
        </p>
      </header>

      <CategoryManager initial={rows} />
    </div>
  );
}
