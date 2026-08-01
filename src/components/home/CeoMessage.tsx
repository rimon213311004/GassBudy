"use client";

import Link from "next/link";
import { motion } from "framer-motion";

/**
 * Split section mirroring the reference "Message from CEO":
 * light panel with the message on the left, media block on the right.
 */
export default function CeoMessage() {
  return (
    <section id="ceo" className="bg-white">
      <div className="mx-auto grid max-w-[1500px] lg:grid-cols-[minmax(0,0.46fr)_minmax(0,0.54fr)]">
        {/* Left — the message */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="bg-steel-100 px-6 py-14 sm:px-12 lg:px-16 lg:py-20"
        >
          <div className="flex items-center gap-4">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-navy-800 text-xl font-bold text-white">
              AH
            </span>
            <h2 className="text-xl font-bold text-flame-600 sm:text-2xl">
              Message from CEO
            </h2>
          </div>

          <p className="mt-7 text-sm leading-relaxed text-steel-500 sm:text-base">
            We are a group of engineers who want to provide good quality and
            affordable gas systems in Bangladesh. Our experience lets us apply
            current technology to varied needs, and we have completed some of the
            most difficult gas system installations in the country. Cost savings,
            high safety, quality and efficiency are our priorities.
          </p>

          <p className="mt-4 text-sm leading-relaxed text-steel-500 sm:text-base">
            We are your one-stop shop for everything related to LPG and SNG gas
            systems — from design and installation through to maintenance. Our
            understanding of the market keeps us offering leading solutions.
          </p>

          <div className="mt-8">
            <p className="text-lg font-bold text-navy-900">Mr. Ahsan Habib</p>
            <p className="mt-1 text-sm text-steel-500">
              Chief Executive Officer
              <br />
              Gas Buddy BD
            </p>
          </div>

          <Link
            href="/#contact"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-flame-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-flame-600"
          >
            Ask More
            <span aria-hidden>›</span>
          </Link>
        </motion.div>

        {/* Right — media / claim panel */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex min-h-[340px] items-center justify-center overflow-hidden bg-gradient-to-br from-navy-800 via-navy-700 to-navy-900 px-6 py-14 sm:px-12 lg:py-20"
        >
          <div
            aria-hidden
            className="absolute -top-24 -right-24 h-80 w-80 rounded-full bg-flame-500/20 blur-3xl"
          />
          <div
            aria-hidden
            className="absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-flame-400/10 blur-3xl"
          />

          <div className="relative text-center">
            <p className="font-[family-name:var(--font-playfair)] text-2xl leading-relaxed text-white sm:text-3xl lg:text-[2.1rem]">
              Discover how we&apos;re transforming
              <br />
              the future of energy with
              <br />
              innovative <span className="font-bold text-flame-400">LPG</span> and{" "}
              <span className="font-bold text-flame-400">SNG</span> solutions.
            </p>

            <motion.a
              href="tel:+8801760651234"
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.96 }}
              className="mt-10 inline-flex h-20 w-20 items-center justify-center rounded-full bg-flame-500 shadow-[0_0_0_14px_rgba(236,102,24,0.15)]"
              aria-label="Call Gas Buddy BD"
            >
              <svg viewBox="0 0 24 24" fill="white" className="ml-1 h-7 w-7">
                <path d="M8 5v14l11-7z" />
              </svg>
            </motion.a>
            <p className="mt-4 text-sm text-white/60">
              Talk to an engineer — 01760 651234
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
