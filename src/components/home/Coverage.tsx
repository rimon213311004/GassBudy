"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { SectionHeading } from "@/components/ui/Section";

const STATS = [
  { value: 12, suffix: "+", label: "Years", sub: "Experience" },
  { value: 64, suffix: "", label: "Districts", sub: "Over BD" },
  { value: 120, suffix: "+", label: "Workers", sub: "Employed" },
];

function CountUp({ to, suffix }: { to: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!inView) return;

    const duration = 1600;
    const start = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      // easeOutCubic
      setN(Math.round(to * (1 - Math.pow(1 - t, 3))));
      if (t < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, to]);

  return (
    <span ref={ref}>
      {n}
      {suffix}
    </span>
  );
}

export default function Coverage() {
  return (
    <section className="relative overflow-hidden bg-navy-900 py-16 sm:py-24">
      <div
        aria-hidden
        className="absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-flame-500/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-5xl px-5 sm:px-8">
        <SectionHeading
          light
          eyebrow="All for Good. Good for All."
          title="We Spread All over Bangladesh"
          subtitle="We provide services all over Bangladesh. We can serve to your door step — just call or write us."
        />

        <div className="mt-14 grid gap-6 sm:grid-cols-3">
          {STATS.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.55, delay: i * 0.12 }}
              className="rounded-2xl border border-white/10 bg-white/5 px-6 py-9 text-center backdrop-blur-sm"
            >
              <p className="font-[family-name:var(--font-playfair)] text-5xl font-bold text-flame-400">
                <CountUp to={stat.value} suffix={stat.suffix} />
              </p>
              <p className="mt-3 text-lg font-semibold text-white">{stat.label}</p>
              <p className="text-sm text-white/60">{stat.sub}</p>
            </motion.div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            href="/#contact"
            className="inline-flex items-center gap-2 rounded-full bg-flame-500 px-8 py-3.5 text-sm font-semibold text-white transition hover:bg-flame-600"
          >
            Ask us Anything
            <span aria-hidden>›</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
