"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { CATEGORIES } from "@/data/products";
import type { PublicProduct } from "@/lib/product-types";

/**
 * Grid with the reference hover treatment: the card image dims under a warm
 * brand gradient, two square action buttons slide in, and the product name
 * fades up underneath.
 *
 * `products` is already filtered server-side and includes admin uploads.
 */
export default function ProductGrid({
  category,
  products,
}: {
  category: string;
  products: PublicProduct[];
}) {
  const router = useRouter();
  const params = useSearchParams();
  const shown = products;

  function setCategory(slug: string) {
    const next = new URLSearchParams(params.toString());
    if (slug === "all") next.delete("category");
    else next.set("category", slug);
    router.push(`/products${next.size ? `?${next}` : ""}`, { scroll: false });
  }

  return (
    <>
      {/* Pill filter tabs */}
      <div className="flex flex-wrap justify-center gap-3">
        {CATEGORIES.map((c) => {
          const active = (category || "all") === c.slug;
          return (
            <button
              key={c.slug}
              onClick={() => setCategory(c.slug)}
              className={`rounded-full border px-6 py-2.5 text-sm font-bold transition ${
                active
                  ? "border-transparent bg-gradient-to-r from-flame-600 to-flame-400 text-white shadow-md"
                  : "border-navy-800/25 bg-white text-navy-800 hover:border-flame-500 hover:text-flame-600"
              }`}
            >
              {c.label}
            </button>
          );
        })}
      </div>

      {shown.length === 0 ? (
        <p className="mt-16 text-center text-steel-500">
          No products in this category yet.
        </p>
      ) : (
        <motion.div
          layout
          className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          <AnimatePresence mode="popLayout">
            {shown.map((product) => (
              <motion.article
                key={product.id}
                id={product.id}
                layout
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.32 }}
                className="group relative overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-steel-200 transition-shadow hover:shadow-2xl"
              >
                <div className="relative aspect-[4/5] overflow-hidden">
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1280px) 33vw, 25vw"
                    className="object-contain p-6 transition-transform duration-500 group-hover:scale-105"
                  />

                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-gradient-to-br from-flame-500/85 to-rose-400/85 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 opacity-0 transition-all duration-300 group-hover:opacity-100">
                    <div className="flex translate-y-3 gap-0.5 transition-transform duration-300 group-hover:translate-y-0">
                      <Link
                        href={`/products/${product.id}`}
                        aria-label={`View ${product.name}`}
                        className="flex h-12 w-12 items-center justify-center bg-navy-800 text-white transition hover:bg-navy-900"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-5 w-5">
                          <circle cx="11" cy="11" r="7" />
                          <path d="m20 20-3.5-3.5" strokeLinecap="round" />
                        </svg>
                      </Link>
                      <Link
                        href="/contact"
                        aria-label={`Request a quote for ${product.name}`}
                        className="flex h-12 w-12 items-center justify-center bg-navy-800 text-white transition hover:bg-navy-900"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-5 w-5">
                          <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" strokeLinejoin="round" />
                          <circle cx="12" cy="10" r="2.5" />
                        </svg>
                      </Link>
                    </div>

                    <p className="translate-y-3 px-6 text-center text-base font-bold text-white transition-transform duration-300 group-hover:translate-y-0">
                      {product.name}
                    </p>
                  </div>
                </div>

                <div className="border-t border-steel-200 p-5">
                  <h2 className="text-sm font-bold text-navy-900 sm:text-base">
                    {product.name}
                  </h2>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-steel-500">
                    {product.blurb}
                  </p>
                  <Link
                    href="/contact"
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-flame-600 hover:underline"
                  >
                    Request a quote <span aria-hidden>›</span>
                  </Link>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </>
  );
}
