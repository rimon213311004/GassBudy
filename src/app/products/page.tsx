import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { getSession } from "@/lib/auth";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/home/Footer";
import ProductGrid from "@/components/products/ProductGrid";
import { categoryLabel } from "@/data/products";
import { getPublicProducts, filterPublic } from "@/lib/catalog";

// Admin uploads must appear without a rebuild.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Products",
  description:
    "LPG vaporizers, first and second stage regulators, gas detection units and complete industrial, auto gas and household LPG solutions from Gas Buddy BD.",
};

// Always fresh so a product uploaded in the admin appears immediately.

// Browsing is public — no session required. Login only gates ordering.
export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const [{ category }, session, all] = await Promise.all([
    searchParams,
    getSession(),
    getPublicProducts(),
  ]);
  const active = category ?? "all";
  const products = filterPublic(all, active);

  return (
    <>
      <Navbar session={session} />

      <main className="bg-white text-navy-900">
        {/* Page banner */}
        <section className="relative overflow-hidden bg-navy-900 py-16 sm:py-20">
          <div
            aria-hidden
            className="absolute inset-0 opacity-[0.12]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)",
              backgroundSize: "52px 52px",
            }}
          />
          <div
            aria-hidden
            className="absolute -top-32 left-1/3 h-96 w-96 rounded-full bg-flame-500/20 blur-[100px]"
          />

          <div className="relative mx-auto max-w-[1400px] px-5 text-center sm:px-8">
            <p className="text-sm font-semibold text-white/60">Choose Your Needs</p>
            <h1 className="mt-2 font-[family-name:var(--font-playfair)] text-4xl font-bold text-white sm:text-5xl">
              All Of Our Products &amp; Service
            </h1>

            <nav aria-label="Breadcrumb" className="mt-5 flex items-center justify-center gap-2 text-xs text-white/50">
              <Link href="/" className="transition hover:text-flame-400">Choose</Link>
              <span aria-hidden>›</span>
              <span className="text-flame-400">Shop</span>
              <span aria-hidden>›</span>
              <Link href="/contact" className="transition hover:text-flame-400">Execute</Link>
            </nav>

            {active !== "all" && (
              <p className="mt-4 inline-block rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-white uppercase">
                {categoryLabel(active)}
              </p>
            )}
          </div>
        </section>

        <section className="mx-auto max-w-[1400px] px-5 py-14 sm:px-8 sm:py-16">
          <Suspense
            fallback={
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="aspect-[4/5] animate-pulse rounded-xl bg-steel-100" />
                ))}
              </div>
            }
          >
            <ProductGrid category={active} products={products} />
          </Suspense>
        </section>

        {/* Quote CTA */}
        <section className="bg-steel-100 py-14">
          <div className="mx-auto max-w-3xl px-5 text-center sm:px-8">
            <h2 className="font-[family-name:var(--font-playfair)] text-3xl font-bold text-navy-900">
              Can&apos;t find what you need?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-steel-500">
              We supply and service all kinds of gas-related products. Tell us your
              load, site and timeline — our engineers will size the right system.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                href="/contact"
                className="rounded-full bg-gradient-to-r from-flame-600 to-flame-400 px-8 py-3.5 text-sm font-semibold text-white transition hover:opacity-90"
              >
                Request a Quote
              </Link>
              <a
                href="tel:+8801760651234"
                className="rounded-full border border-navy-800/25 px-8 py-3.5 text-sm font-semibold text-navy-900 transition hover:bg-white"
              >
                Call 01760 651234
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
