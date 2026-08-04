/**
 * Client-safe product types and pure helpers.
 *
 * Deliberately free of any database/server import — client components pull
 * `filterPublic` as a *value*, which would drag `@/lib/db` into the browser
 * bundle and blow up on the server-only MONGODB_URI check.
 * Server-side fetching lives in `@/lib/catalog`.
 */

export type PublicProduct = {
  id: string;
  name: string;
  image: string;
  categories: string[];
  blurb: string;
  /** Where the record came from — DB products are admin uploads. */
  fromDb: boolean;
};

export function filterPublic(products: PublicProduct[], category?: string) {
  if (!category || category === "all") return products;
  return products.filter((p) => p.categories.includes(category));
}
