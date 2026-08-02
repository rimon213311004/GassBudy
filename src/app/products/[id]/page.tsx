import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getSession } from "@/lib/auth";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/home/Footer";
import { CATEGORIES } from "@/data/products";
import { getPublicProducts } from "@/lib/catalog";

type Ctx = { params: Promise<{ id: string }> };

// Rendered on demand so admin uploads get detail pages without a rebuild.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Ctx): Promise<Metadata> {
  const { id } = await params;
  const product = (await getPublicProducts()).find((p) => p.id === id);
  if (!product) return { title: "Product not found" };
  return { title: product.name, description: product.blurb };
}

export default async function ProductDetail({ params }: Ctx) {
  const [{ id }, session, all] = await Promise.all([
    params,
    getSession(),
    getPublicProducts(),
  ]);

  const product = all.find((p) => p.id === id);
  if (!product) notFound();

  const related = all
    .filter(
      (p) => p.id !== product.id && p.categories.some((c) => product.categories.includes(c))
    )
    .slice(0, 4);

  return (
    <>
      <Navbar session={session} />

      <main className="bg-white text-navy-900">
        <div className="mx-auto max-w-[1300px] px-5 py-10 sm:px-8 sm:py-14">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-steel-500">
            <Link href="/" className="hover:text-flame-600">Home</Link>
            <span aria-hidden>›</span>
            <Link href="/products" className="hover:text-flame-600">Products</Link>
            <span aria-hidden>›</span>
            <span className="text-navy-900">{product.name}</span>
          </nav>

          <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-14">
            <div className="relative aspect-square overflow-hidden rounded-2xl bg-steel-100 ring-1 ring-steel-200">
              <Image
                src={product.image}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-contain p-10"
              />
            </div>

            <div>
              <div className="flex flex-wrap gap-2">
                {product.categories.map((slug) => (
                  <Link
                    key={slug}
                    href={`/products?category=${slug}`}
                    className="rounded-full bg-flame-500/10 px-3 py-1 text-[11px] font-bold tracking-wide text-flame-600 uppercase transition hover:bg-flame-500/20"
                  >
                    {CATEGORIES.find((c) => c.slug === slug)?.label ?? slug}
                  </Link>
                ))}
              </div>

              <h1 className="mt-4 font-[family-name:var(--font-playfair)] text-3xl font-bold sm:text-4xl">
                {product.name}
              </h1>

              <p className="mt-4 text-base leading-relaxed text-steel-500">
                {product.blurb}
              </p>

              <p className="mt-6 inline-block rounded-lg bg-steel-100 px-4 py-2.5 text-sm font-semibold text-navy-900">
                Price on request
              </p>

              <ul className="mt-7 space-y-3 border-t border-steel-200 pt-7">
                {[
                  "Supplied, installed and commissioned by our own engineers",
                  "Safety-compliant to national and international standards",
                  "Backed by lifetime maintenance and leak/pressure testing",
                  "Nationwide delivery and after-sales support",
                ].map((point) => (
                  <li key={point} className="flex gap-3 text-sm text-steel-500">
                    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2} className="mt-0.5 h-4 w-4 shrink-0 text-flame-500">
                      <path d="m4 10 4 4 8-8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {point}
                  </li>
                ))}
              </ul>

              <div className="mt-9 flex flex-wrap gap-3">
                <Link
                  href="/contact"
                  className="rounded-full bg-gradient-to-r from-flame-600 to-flame-400 px-8 py-3.5 text-sm font-semibold text-white transition hover:opacity-90"
                >
                  Request a Quote
                </Link>
                <a
                  href="tel:+8801760651234"
                  className="rounded-full border border-navy-800/25 px-8 py-3.5 text-sm font-semibold text-navy-900 transition hover:bg-steel-100"
                >
                  Call 01760 651234
                </a>
              </div>
            </div>
          </div>

          {related.length > 0 && (
            <section className="mt-20">
              <h2 className="font-[family-name:var(--font-playfair)] text-2xl font-bold">
                Related products
              </h2>
              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {related.map((p) => (
                  <Link
                    key={p.id}
                    href={`/products/${p.id}`}
                    className="group overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-steel-200 transition hover:shadow-xl"
                  >
                    <div className="relative aspect-square">
                      <Image
                        src={p.image}
                        alt={p.name}
                        fill
                        sizes="(max-width: 640px) 100vw, 25vw"
                        className="object-contain p-5 transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <p className="border-t border-steel-200 p-4 text-sm font-semibold group-hover:text-flame-600">
                      {p.name}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}
