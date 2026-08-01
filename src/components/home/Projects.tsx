"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SectionHeading } from "@/components/ui/Section";
import { PROJECT_TYPES, filterProjects, projectTypeLabel } from "@/data/projects";

export default function Projects() {
  const [type, setType] = useState<string>("all");
  const shown = filterProjects(type);

  return (
    <section id="projects" className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <SectionHeading
          eyebrow="What we have delivered"
          title="Our Projects"
          subtitle="Industrial, domestic, restaurant and auto gas installations across Bangladesh."
        />

        <div className="mt-10 flex flex-wrap justify-center gap-3">
          {PROJECT_TYPES.map((t) => (
            <button
              key={t.slug}
              onClick={() => setType(t.slug)}
              className={`rounded-full border px-6 py-2.5 text-sm font-bold transition ${
                type === t.slug
                  ? "border-transparent bg-gradient-to-r from-flame-600 to-flame-400 text-white shadow-md"
                  : "border-navy-800/25 bg-white text-navy-800 hover:border-flame-500 hover:text-flame-600"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <motion.div layout className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {shown.map((project) => (
              <motion.article
                key={project.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.32 }}
                whileHover={{ y: -8 }}
                className="group overflow-hidden rounded-xl border border-steel-200 bg-white shadow-sm transition-shadow hover:shadow-xl"
              >
                <Link href={`/projects/${project.id}`} className="block">
                  <div className="relative h-52 overflow-hidden">
                    <Image
                      src={project.image}
                      alt={project.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-900/70 via-navy-900/10 to-transparent" />
                    <span className="absolute top-4 left-4 rounded-full bg-flame-500 px-3.5 py-1.5 text-[11px] font-bold tracking-wide text-white uppercase">
                      {projectTypeLabel(project.type)}
                    </span>
                  </div>

                  <div className="p-6">
                    <h3 className="text-base font-bold text-navy-900 group-hover:text-flame-600">
                      {project.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-steel-500">
                      {project.blurb}
                    </p>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-flame-600">
                      View project <span aria-hidden>›</span>
                    </span>
                  </div>
                </Link>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>

        <div className="mt-10 text-center">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 rounded-full border border-navy-800 px-8 py-3 text-sm font-semibold text-navy-900 transition hover:bg-navy-900 hover:text-white"
          >
            All Projects
            <span aria-hidden>›</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
