/**
 * Static product catalog, mirroring gasbuddybd.com/shop-full.html.
 * Shared by the homepage showcase and /products so the two can't drift.
 * Once products are added through the admin dashboard they are merged in
 * on top of these.
 */

export const CATEGORIES = [
  { slug: "all", label: "All Products" },
  { slug: "industrial-solution", label: "INDUSTRIAL SOLUTION" },
  { slug: "auto-gas-solution", label: "AUTO GAS SOLUTION" },
  { slug: "household-lpg-solution", label: "HOUSEHOLD LPG SOLUTION" },
  { slug: "lpg", label: "LPG" },
  { slug: "factory", label: "Factory" },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]["slug"];

export type CatalogProduct = {
  id: string;
  name: string;
  image: string;
  categories: Exclude<CategorySlug, "all">[];
  blurb: string;
};

export const CATALOG: CatalogProduct[] = [
  {
    id: "lpg-vaporizer-1",
    name: "Our Most Demanded LPG Vaporizer",
    image: "/products/lpg-vaporizer-1.jpg",
    categories: ["industrial-solution", "lpg"],
    blurb: "Explosion-proof electric vaporizer for continuous industrial LPG draw-off.",
  },
  {
    id: "lpg-vaporizer-2",
    name: "Our Another LPG Vaporizer",
    image: "/products/lpg-vaporizer-2.jpg",
    categories: ["industrial-solution", "lpg"],
    blurb: "Compact vaporizer unit with integrated pressure control and safety cut-off.",
  },
  {
    id: "lpg-vaporizer-3",
    name: "Super Premium LPG Vaporizer",
    image: "/products/lpg-vaporizer-3.jpg",
    categories: ["industrial-solution", "factory"],
    blurb: "High-capacity vaporizer with control panel for large factory installations.",
  },
  {
    id: "first-stage-regulator",
    name: "First Stage Regulator",
    image: "/products/first-stage-regulator.jpg",
    categories: ["industrial-solution", "household-lpg-solution"],
    blurb: "Tank-side pressure reduction, the first step in every reticulation system.",
  },
  {
    id: "second-stage-regulator-1",
    name: "Second Stage Regulator 1",
    image: "/products/second-stage-regulator-1.jpg",
    categories: ["household-lpg-solution", "auto-gas-solution"],
    blurb: "Delivers stable appliance-level outlet pressure for domestic reticulation.",
  },
  {
    id: "second-stage-regulator-2",
    name: "Second Stage Regulator 2",
    image: "/products/second-stage-regulator-2.jpg",
    categories: ["household-lpg-solution", "auto-gas-solution"],
    blurb: "Alternate second-stage body with higher throughput for larger buildings.",
  },
  {
    id: "gas-detection-unit",
    name: "Gas Detection Unit",
    image: "/products/gas-detection-unit.jpg",
    categories: ["industrial-solution", "factory"],
    blurb: "Continuous leak monitoring with audible alarm for plant and kitchen safety.",
  },
];

export function filterCatalog(category: string | undefined) {
  if (!category || category === "all") return CATALOG;
  return CATALOG.filter((p) =>
    p.categories.includes(category as Exclude<CategorySlug, "all">)
  );
}

export function categoryLabel(slug: string | undefined) {
  return CATEGORIES.find((c) => c.slug === slug)?.label ?? "All Products";
}
