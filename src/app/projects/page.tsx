import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { getSession } from "@/lib/auth";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/home/Footer";
import ProjectGrid from "@/components/projects/ProjectGrid";
import { projectTypeLabel } from "@/data/projects";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Industrial, domestic, restaurant and auto gas station LPG projects delivered by Gas Buddy BD across Bangladesh.",
};

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const [{ type }, session] = await Promise.all([searchParams, getSession()]);
  const active = type ?? "all";

  return (
    <>
      <Navbar session={session} />

      <main className="bg-white text-navy-900">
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
          <div aria-hidden className="absolute -top-32 right-1/3 h-96 w-96 rounded-full bg-flame-500/20 blur-[100px]" />

          <div className="relative mx-auto max-w-[1400px] px-5 text-center sm:px-8">
            <p className="text-sm font-semibold text-white/60">What we have delivered</p>
            <h1 className="mt-2 font-[family-name:var(--font-playfair)] text-4xl font-bold text-white sm:text-5xl">
              Our Projects
            </h1>

            <nav aria-label="Breadcrumb" className="mt-5 flex items-center justify-center gap-2 text-xs text-white/50">
              <Link href="/" className="transition hover:text-flame-400">Home</Link>
              <span aria-hidden>›</span>
              <span className="text-flame-400">Projects</span>
            </nav>

            {active !== "all" && (
              <p className="mt-4 inline-block rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-white uppercase">
                {projectTypeLabel(active)}
              </p>
            )}
          </div>
        </section>

        <section className="mx-auto max-w-[1400px] px-5 py-14 sm:px-8 sm:py-16">
          <Suspense
            fallback={
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="aspect-[4/3] animate-pulse rounded-xl bg-steel-100" />
                ))}
              </div>
            }
          >
            <ProjectGrid type={active} />
          </Suspense>
        </section>

        <section className="bg-steel-100 py-14">
          <div className="mx-auto max-w-3xl px-5 text-center sm:px-8">
            <h2 className="font-[family-name:var(--font-playfair)] text-3xl font-bold text-navy-900">
              Planning a gas system?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-steel-500">
              A detailed site survey is where every project starts. Book a free
              consultation and our engineers will assess your load and layout.
            </p>
            <Link
              href="/contact"
              className="mt-7 inline-block rounded-full bg-gradient-to-r from-flame-600 to-flame-400 px-8 py-3.5 text-sm font-semibold text-white transition hover:opacity-90"
            >
              Book a Free Consultation
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
