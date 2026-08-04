"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SectionHeading } from "@/components/ui/Section";
import { CATEGORIES } from "@/data/products";
import { filterPublic, type PublicProduct } from "@/lib/product-types";

export default function ProductShowcaseClient({
  products,
}: {
  products: PublicProduct[];
}) {
  const [tab, setTab] = useState<string>("all");
  const shown = filterPublic(products, tab).slice(0, 8);

  return (
    <section id="products" className="bg-steel-100 py-16 sm:py-20">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <SectionHeading
          eyebrow="Choose Your Needs"
          title="All Of Our Products & Service"
        />

        {/* Pill filter tabs */}
        <div className="mt-10 flex flex-wrap justify-center gap-2 sm:gap-3">
          {CATEGORIES.map((c) => {
            const active = tab === c.slug;
            return (
              <button
                key={c.slug}
                onClick={() => setTab(c.slug)}
                className={`rounded-full border px-4 py-2 text-xs font-bold transition sm:px-6 sm:py-2.5 sm:text-sm ${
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
          <p className="mt-14 text-center text-sm text-steel-500">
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
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  whileHover={{ y: -8 }}
                  className="group overflow-hidden rounded-xl bg-white shadow-sm transition-shadow hover:shadow-xl"
                >
                  <Link href={`/products/${product.id}`} className="block">
                    <div className="relative aspect-square overflow-hidden bg-white">
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1280px) 33vw, 25vw"
                        className="object-contain p-5 transition-transform duration-500 group-hover:scale-110"
                      />
                    </div>

                    <div className="border-t border-steel-200 p-5">
                      <h3 className="text-sm font-bold text-navy-900 group-hover:text-flame-600 sm:text-base">
                        {product.name}
                      </h3>
                      <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-flame-600">
                        View details <span aria-hidden>›</span>
                      </span>
                    </div>
                  </Link>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        <div className="mt-10 text-center">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 rounded-full bg-navy-800 px-8 py-3 text-sm font-semibold text-white transition hover:bg-navy-900"
          >
            View All Products
            <span aria-hidden>›</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
