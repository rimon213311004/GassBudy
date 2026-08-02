import Link from "next/link";
import Image from "next/image";
import connectDB from "@/lib/db";
import Product from "@/models/Product";
import Category from "@/models/Category";
import { formatDate } from "@/lib/format";
import DeleteProductButton from "@/components/admin/DeleteProductButton";

export const dynamic = "force-dynamic";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const { category, q } = await searchParams;
  await connectDB();

  // Referenced so Mongoose registers the schema before `.populate("category")`.
  void Category;

  const filter: Record<string, unknown> = {};
  if (q) filter.name = { $regex: q, $options: "i" };

  if (category) {
    const cat = await Category.findOne({ slug: category }).select("_id").lean();
    if (cat) filter.category = (cat as { _id: unknown })._id;
  }

  const [products, categories] = await Promise.all([
    Product.find(filter)
      .populate("category", "name slug")
      .sort({ createdAt: -1 })
      .limit(200)
      .lean(),
    Category.find().sort({ order: 1, name: 1 }).lean(),
  ]);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-bold text-navy-900">
            Products
          </h1>
          <p className="mt-1 text-sm text-steel-500">
            {products.length} product{products.length === 1 ? "" : "s"} · images stored on Cloudinary
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className="rounded-lg flame-gradient px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
        >
          + Add product
        </Link>
      </header>

      {categories.length === 0 && (
        <p className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
          You have no categories yet — <Link href="/admin/categories" className="font-semibold underline">create one first</Link>, products need a category.
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <Link
          href="/admin/products"
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
            !category ? "bg-navy-800 text-white" : "bg-white text-steel-500 hover:bg-steel-200/60"
          }`}
        >
          All
        </Link>
        {categories.map((row) => {
          const c = row as unknown as { _id: string; name: string; slug: string };
          return (
            <Link
              key={String(c._id)}
              href={`/admin/products?category=${c.slug}`}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                category === c.slug
                  ? "bg-navy-800 text-white"
                  : "bg-white text-steel-500 hover:bg-steel-200/60"
              }`}
            >
              {c.name}
            </Link>
          );
        })}
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-steel-200 bg-steel-100/60">
            <tr className="text-xs tracking-wide text-steel-500 uppercase">
              <th className="px-5 py-3 font-semibold">Product</th>
              <th className="px-5 py-3 font-semibold">Category</th>
              <th className="px-5 py-3 font-semibold">Brand</th>
              <th className="px-5 py-3 font-semibold">Status</th>
              <th className="px-5 py-3 font-semibold">Views</th>
              <th className="px-5 py-3 font-semibold">Added</th>
              <th className="px-5 py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-steel-200">
            {products.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-5 py-16 text-center text-steel-500">
                  No products yet. Click <strong>Add product</strong> to upload your first one.
                </td>
              </tr>
            ) : (
              products.map((row) => {
                const p = row as unknown as {
                  _id: string;
                  name: string;
                  slug: string;
                  brand?: string;
                  isActive: boolean;
                  isFeatured: boolean;
                  viewCount?: number;
                  createdAt: string;
                  images: { url: string }[];
                  category: { name?: string } | null;
                };
                return (
                  <tr key={String(p._id)} className="transition hover:bg-steel-100/50">
                    <td className="px-5 py-3">
                      <Link
                        href={`/admin/products/${p._id}`}
                        className="group flex items-center gap-3"
                      >
                        <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-steel-100">
                          {p.images?.[0]?.url ? (
                            <Image
                              src={p.images[0].url}
                              alt=""
                              fill
                              sizes="44px"
                              className="object-cover"
                            />
                          ) : null}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate font-semibold text-navy-900 group-hover:text-flame-600">
                            {p.name}
                          </span>
                          <span className="block truncate text-xs text-steel-500">
                            /{p.slug}
                          </span>
                        </span>
                      </Link>
                    </td>
                    <td className="px-5 py-3 text-steel-500">{p.category?.name ?? "—"}</td>
                    <td className="px-5 py-3 text-steel-500">{p.brand || "—"}</td>
                    <td className="px-5 py-3">
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                          p.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-steel-100 text-steel-500"
                        }`}
                      >
                        {p.isActive ? "Live" : "Draft"}
                      </span>
                      {p.isFeatured && (
                        <span className="ml-1 rounded bg-flame-600/10 px-2 py-0.5 text-[10px] font-bold text-flame-600 uppercase">
                          Featured
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-steel-500">{p.viewCount ?? 0}</td>
                    <td className="px-5 py-3 text-xs text-steel-500">
                      {formatDate(p.createdAt)}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-2">
                        <Link
                          href={`/admin/products/${p._id}`}
                          className="rounded-lg border border-steel-200 px-3 py-1.5 text-xs font-semibold text-navy-800 transition hover:bg-steel-100"
                        >
                          Edit
                        </Link>
                        <DeleteProductButton id={String(p._id)} name={p.name} />
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
