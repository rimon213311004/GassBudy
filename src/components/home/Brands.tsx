"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { SectionHeading } from "@/components/ui/Section";

const BRANDS = [
  { name: "Elster", src: "/partners/elster.png" },
  { name: "Fini Regulators", src: "/partners/fini-regulators.png" },
  { name: "Fisher Regulators", src: "/partners/fisher-regulators.png" },
  { name: "Gurbong Vaporizer", src: "/partners/gurbong-vaporizer.png" },
  { name: "I-Maximum SNG", src: "/partners/i-maximum-sng.png" },
  { name: "Itron Regulators", src: "/partners/itron-regulators.png" },
  { name: "Jinu Vaporizer", src: "/partners/jinu-vaporizer.png" },
  { name: "Kagla Vaporizer", src: "/partners/kagla-vaporizer.png" },
  { name: "Rego Regulator", src: "/partners/rego-regulator.png" },
];

export default function Brands() {
  return (
    <section className="bg-steel-100 py-16 sm:py-20">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <SectionHeading title="Brands We Offer" />

        <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {BRANDS.map((brand, i) => (
            <motion.div
              key={brand.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.45, delay: (i % 5) * 0.07 }}
              whileHover={{ y: -6 }}
              className="flex h-28 items-center justify-center rounded-xl bg-white px-6 shadow-sm transition-shadow hover:shadow-lg"
            >
              <Image
                src={brand.src}
                alt={brand.name}
                width={160}
                height={80}
                className="max-h-16 w-auto object-contain grayscale transition duration-300 hover:grayscale-0"
              />
            </motion.div>
          ))}
        </div>

        {/* Brochure banner */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="relative mt-12 overflow-hidden rounded-xl bg-gradient-to-r from-navy-900 via-navy-800 to-navy-700 px-6 py-10 sm:px-12"
        >
          <div
            aria-hidden
            className="absolute -top-16 -right-10 h-56 w-56 rounded-full bg-flame-500/20 blur-3xl"
          />
          <div className="relative flex flex-wrap items-center justify-between gap-5">
            <div>
              <p className="text-sm text-white/60">Corporate Brochure</p>
              <p className="mt-1 text-2xl font-bold text-white">
                Everything we build, in one PDF
              </p>
            </div>
            <a
              href="/api/brochure"
              download="Gas-Buddy-BD-Corporate-Brochure.pdf"
              className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3 text-sm font-semibold text-navy-900 transition hover:bg-steel-100"
            >
              Download Brochure
              <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
                <path d="M10 3v9m0 0 3.5-3.5M10 12 6.5 8.5M4 15h12" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
