import { getPublicProducts } from "@/lib/catalog";
import ProductShowcaseClient from "./ProductShowcaseClient";

/**
 * Server wrapper — pulls the merged catalogue (admin uploads + static) so the
 * homepage showcase stays in sync with whatever is in the dashboard.
 */
export default async function ProductShowcase() {
  const products = await getPublicProducts();
  return <ProductShowcaseClient products={products} />;
}
