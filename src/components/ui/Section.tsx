"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

/** Serif section heading + subtitle, matching the reference rhythm. */
export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  light = false,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  light?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="text-center"
    >
      {eyebrow && (
        <p
          className={`text-sm font-semibold ${light ? "text-white/70" : "text-steel-500"}`}
        >
          {eyebrow}
        </p>
      )}
      <h2
        className={`mt-1 font-[family-name:var(--font-playfair)] text-3xl font-bold sm:text-4xl ${
          light ? "text-white" : "text-navy-900"
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p className={`mt-2 text-base ${light ? "text-white/70" : "text-steel-500"}`}>
          {subtitle}
        </p>
      )}
    </motion.div>
  );
}

/** Fade-and-rise wrapper used throughout the page. */
export function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
