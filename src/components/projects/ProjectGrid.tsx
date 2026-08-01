"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { PROJECT_TYPES, filterProjects, projectTypeLabel } from "@/data/projects";

/** Same interaction language as the products grid, tuned for photography. */
export default function ProjectGrid({ type }: { type: string }) {
  const router = useRouter();
  const params = useSearchParams();
  const shown = filterProjects(type);

  function setType(slug: string) {
    const next = new URLSearchParams(params.toString());
    if (slug === "all") next.delete("type");
    else next.set("type", slug);
    router.push(`/projects${next.size ? `?${next}` : ""}`, { scroll: false });
  }

  return (
    <>
      <div className="flex flex-wrap justify-center gap-3">
        {PROJECT_TYPES.map((t) => {
          const active = (type || "all") === t.slug;
          return (
            <button
              key={t.slug}
              onClick={() => setType(t.slug)}
              className={`rounded-full border px-6 py-2.5 text-sm font-bold transition ${
                active
                  ? "border-transparent bg-gradient-to-r from-flame-600 to-flame-400 text-white shadow-md"
                  : "border-navy-800/25 bg-white text-navy-800 hover:border-flame-500 hover:text-flame-600"
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {shown.length === 0 ? (
        <p className="mt-16 text-center text-steel-500">
          No projects in this category yet.
        </p>
      ) : (
        <motion.div layout className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {shown.map((project) => (
              <motion.article
                key={project.id}
                layout
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.32 }}
                className="group overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-steel-200 transition-shadow hover:shadow-2xl"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image
                    src={project.image}
                    alt={project.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-900/80 via-navy-900/10 to-transparent" />

                  <span className="absolute top-4 left-4 rounded-full bg-flame-500 px-3.5 py-1.5 text-[11px] font-bold tracking-wide text-white uppercase">
                    {projectTypeLabel(project.type)}
                  </span>

                  {/* Hover action */}
                  <div className="absolute inset-0 flex items-center justify-center bg-navy-900/55 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    <Link
                      href={`/projects/${project.id}`}
                      className="translate-y-3 rounded-full bg-flame-500 px-6 py-3 text-sm font-semibold text-white transition-transform duration-300 group-hover:translate-y-0"
                    >
                      View Project ›
                    </Link>
                  </div>
                </div>

                <div className="p-6">
                  <h2 className="text-base font-bold text-navy-900 group-hover:text-flame-600">
                    {project.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-steel-500">
                    {project.blurb}
                  </p>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </>
  );
}
