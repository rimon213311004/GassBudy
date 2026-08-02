import connectDB from "@/lib/db";
import Product from "@/models/Product";
import Category from "@/models/Category";
import { CATALOG, type CatalogProduct } from "@/data/products";

/**
 * Unified product shape used by every public surface.
 * Products uploaded through the admin dashboard are merged on top of the
 * built-in static catalogue, so a new upload appears on the site immediately.
 */
export type PublicProduct = {
  id: string;
  name: string;
  image: string;
  categories: string[];
  blurb: string;
  /** Where the record came from — DB products link to their own detail page. */
  fromDb: boolean;
};

function fromStatic(p: CatalogProduct): PublicProduct {
  return { ...p, categories: [...p.categories], fromDb: false };
}

/**
 * Fetch every live product: database first (newest first), then the static
 * catalogue. A DB product with the same slug as a static one wins.
 */
export async function getPublicProducts(): Promise<PublicProduct[]> {
  let dbProducts: PublicProduct[] = [];

  try {
    await connectDB();
    // Touch the model so Mongoose registers it before `.populate`.
    void Category;

    const docs = await Product.find({ isActive: true })
      .populate("category", "name slug")
      .sort({ order: 1, createdAt: -1 })
      .lean();

    const mapped = (docs as unknown as {
      _id: unknown;
      name: string;
      slug: string;
      shortDescription?: string;
      description?: string;
      images?: { url?: string }[];
      category?: { slug?: string; name?: string } | null;
    }[])
      .map((d): PublicProduct | null => {
        const image = d.images?.[0]?.url;
        // A product with no image would render as an empty card — skip it.
        if (!image) return null;

        return {
          id: d.slug,
          name: d.name,
          image,
          categories: d.category?.slug ? [d.category.slug] : [],
          blurb:
            d.shortDescription?.trim() ||
            d.description?.trim() ||
            "Contact us for full specifications.",
          fromDb: true,
        };
      });

    dbProducts = mapped.filter((p): p is PublicProduct => p !== null);
  } catch (err) {
    // Never let a DB hiccup blank the public catalogue.
    console.error("[catalog] database products unavailable", err);
  }

  const seen = new Set(dbProducts.map((p) => p.id));
  const statics = CATALOG.filter((p) => !seen.has(p.id)).map(fromStatic);

  return [...dbProducts, ...statics];
}

export function filterPublic(products: PublicProduct[], category?: string) {
  if (!category || category === "all") return products;
  return products.filter((p) => p.categories.includes(category));
}

export async function getPublicProduct(id: string) {
  const all = await getPublicProducts();
  return all.find((p) => p.id === id) ?? null;
}
