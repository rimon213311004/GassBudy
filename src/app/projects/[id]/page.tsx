import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getSession } from "@/lib/auth";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/home/Footer";
import { PROJECTS, projectTypeLabel } from "@/data/projects";

type Ctx = { params: Promise<{ id: string }> };

// The page reads the session cookie for the navbar, so it cannot be
// statically generated — cookies() is unavailable at build time.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Ctx): Promise<Metadata> {
  const { id } = await params;
  const project = PROJECTS.find((p) => p.id === id);
  if (!project) return { title: "Project not found" };
  return { title: project.title, description: project.blurb };
}

export default async function ProjectDetail({ params }: Ctx) {
  const [{ id }, session] = await Promise.all([params, getSession()]);
  const project = PROJECTS.find((p) => p.id === id);
  if (!project) notFound();

  const related = PROJECTS.filter(
    (p) => p.id !== project.id && p.type === project.type
  ).slice(0, 3);

  return (
    <>
      <Navbar session={session} />

      <main className="bg-white text-navy-900">
        {/* Full-bleed hero image */}
        <section className="relative h-[320px] sm:h-[420px]">
          <Image
            src={project.image}
            alt={project.title}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-900 via-navy-900/60 to-navy-900/30" />

          <div className="absolute inset-x-0 bottom-0">
            <div className="mx-auto max-w-[1300px] px-5 pb-10 sm:px-8">
              <span className="rounded-full bg-flame-500 px-3.5 py-1.5 text-[11px] font-bold tracking-wide text-white uppercase">
                {projectTypeLabel(project.type)}
              </span>
              <h1 className="mt-4 max-w-3xl font-[family-name:var(--font-playfair)] text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
                {project.title}
              </h1>
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-[1300px] px-5 py-12 sm:px-8 sm:py-16">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-steel-500">
            <Link href="/" className="hover:text-flame-600">Home</Link>
            <span aria-hidden>›</span>
            <Link href="/projects" className="hover:text-flame-600">Projects</Link>
            <span aria-hidden>›</span>
            <span className="text-navy-900">{project.title}</span>
          </nav>

          <div className="mt-8 grid gap-12 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div>
              <h2 className="font-[family-name:var(--font-playfair)] text-2xl font-bold">
                Overview
              </h2>
              <p className="mt-4 text-base leading-relaxed text-steel-500">
                {project.blurb}
              </p>

              <h3 className="mt-10 font-[family-name:var(--font-playfair)] text-xl font-bold">
                Scope of work
              </h3>
              <ul className="mt-5 space-y-3">
                {project.scope.map((item) => (
                  <li key={item} className="flex gap-3 text-sm text-steel-500">
                    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2} className="mt-0.5 h-4 w-4 shrink-0 text-flame-500">
                      <path d="m4 10 4 4 8-8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <aside className="h-fit rounded-2xl bg-navy-900 p-7 text-white">
              <h3 className="text-lg font-bold">Need something similar?</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-white/60">
                Every installation starts with a site survey. Tell us your load and
                layout and we&apos;ll size the right system.
              </p>
              <Link
                href="/contact"
                className="mt-6 block rounded-full bg-gradient-to-r from-flame-600 to-flame-400 px-6 py-3 text-center text-sm font-semibold transition hover:opacity-90"
              >
                Request a Quote
              </Link>
              <a
                href="tel:+8801760651234"
                className="mt-3 block rounded-full border border-white/20 px-6 py-3 text-center text-sm font-semibold transition hover:bg-white/10"
              >
                01760 651234
              </a>
            </aside>
          </div>

          {related.length > 0 && (
            <section className="mt-20">
              <h2 className="font-[family-name:var(--font-playfair)] text-2xl font-bold">
                Related projects
              </h2>
              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((p) => (
                  <Link
                    key={p.id}
                    href={`/projects/${p.id}`}
                    className="group overflow-hidden rounded-xl shadow-sm ring-1 ring-steel-200 transition hover:shadow-xl"
                  >
                    <div className="relative aspect-[4/3]">
                      <Image
                        src={p.image}
                        alt={p.title}
                        fill
                        sizes="(max-width: 640px) 100vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    </div>
                    <p className="bg-white p-4 text-sm font-semibold group-hover:text-flame-600">
                      {p.title}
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
