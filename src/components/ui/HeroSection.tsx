"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState, type MouseEvent } from "react";

/**
 * Gas-industry hero.
 *
 * Depth is built from four planes that move at different rates as the pointer
 * travels across the section: blueprint grid → glow → photo card → glass HUD
 * chips. Everything sits inside a contained grid (no negative margins), so
 * nothing clips at any breakpoint. The tilt is disabled on touch devices and
 * for users who prefer reduced motion.
 */

const TRUST = [
  { value: "12+", label: "Years Experience" },
  { value: "64", label: "Districts Covered" },
  { value: "120+", label: "Engineers & Crew" },
];

export default function HeroSection() {
  const [interactive, setInteractive] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setInteractive(fine && !calm);
  }, []);

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const spring = { stiffness: 110, damping: 18, mass: 0.5 };
  const sx = useSpring(px, spring);
  const sy = useSpring(py, spring);

  // Each plane gets its own amplitude — that difference is what reads as depth.
  const cardRotateY = useTransform(sx, [-0.5, 0.5], [11, -11]);
  const cardRotateX = useTransform(sy, [-0.5, 0.5], [-8, 8]);
  const gridX = useTransform(sx, [-0.5, 0.5], [22, -22]);
  const gridY = useTransform(sy, [-0.5, 0.5], [14, -14]);
  const glowX = useTransform(sx, [-0.5, 0.5], [-34, 34]);
  const chipsX = useTransform(sx, [-0.5, 0.5], [-26, 26]);
  const chipsY = useTransform(sy, [-0.5, 0.5], [-16, 16]);

  function onMove(e: MouseEvent<HTMLElement>) {
    if (!interactive) return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
  }
  function onLeave() {
    px.set(0);
    py.set(0);
  }

  const stagger = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
  };
  const rise = {
    hidden: { opacity: 0, y: 24 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const },
    },
  };

  return (
    <section
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className="relative isolate overflow-hidden bg-navy-900"
      style={{ perspective: 1500 }}
    >
      {/* ── Plane 1: blueprint grid ─────────────────────────── */}
      <motion.div
        aria-hidden
        style={{ x: gridX, y: gridY }}
        className="pointer-events-none absolute -inset-16 opacity-[0.13]"
      >
        <div
          className="h-full w-full"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)",
            backgroundSize: "58px 58px",
            maskImage: "radial-gradient(ellipse 80% 70% at 50% 40%, #000 40%, transparent 100%)",
            WebkitMaskImage: "radial-gradient(ellipse 80% 70% at 50% 40%, #000 40%, transparent 100%)",
          }}
        />
      </motion.div>

      {/* ── Plane 2: flame glow ─────────────────────────────── */}
      <motion.div aria-hidden style={{ x: glowX }} className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 -left-24 h-[34rem] w-[34rem] rounded-full bg-flame-500/25 blur-[110px]" />
        <div className="absolute -right-32 -bottom-20 h-[30rem] w-[30rem] rounded-full bg-navy-600/50 blur-[110px]" />
      </motion.div>

      {/* Animated pipeline running along the bottom */}
      <svg aria-hidden viewBox="0 0 1440 120" className="pointer-events-none absolute inset-x-0 bottom-0 h-24 w-full opacity-40">
        <path d="M0 84h330l34-34h286l34 34h420l38-38h298" fill="none" stroke="rgba(255,255,255,.16)" strokeWidth="2" />
        <path
          d="M0 84h330l34-34h286l34 34h420l38-38h298"
          fill="none"
          stroke="var(--color-flame-500)"
          strokeWidth="2.5"
          strokeDasharray="90 1400"
          strokeLinecap="round"
        >
          <animate attributeName="stroke-dashoffset" from="1490" to="0" dur="7s" repeatCount="indefinite" />
        </path>
      </svg>

      <div className="relative mx-auto grid max-w-[1400px] items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-14 lg:py-24">
        {/* ── Copy ──────────────────────────────────────────── */}
        <motion.div variants={stagger} initial="hidden" animate="visible">
          <motion.div variants={rise} className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/5 py-1.5 pr-5 pl-2 backdrop-blur-sm">
            <span className="relative flex h-6 w-6 items-center justify-center">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-flame-500/50" />
              <span className="relative h-2.5 w-2.5 rounded-full bg-flame-500" />
            </span>
            <span className="text-[11px] font-semibold tracking-[0.18em] text-white/80 uppercase">
              Industrial Gas Solution
            </span>
          </motion.div>

          <motion.h1 variants={rise} className="mt-7 text-[2.6rem] leading-[1.05] font-bold tracking-tight text-white sm:text-6xl xl:text-[4.2rem]">
            LPG &amp; SNG
            <br />
            <span className="bg-gradient-to-r from-flame-400 via-flame-500 to-flame-300 bg-clip-text text-transparent">
              Gas Systems
            </span>
            <br />
            <span className="text-white/90">Built to Last.</span>
          </motion.h1>

          <motion.p variants={rise} className="mt-6 max-w-lg text-base leading-relaxed text-white/65 sm:text-lg">
            Design, installation, commissioning and maintenance of complete
            industrial and domestic gas systems — engineered for safety,
            delivered across Bangladesh.
          </motion.p>

          <motion.div variants={rise} className="mt-9 flex flex-wrap gap-3">
            <Link
              href="/#contact"
              className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-flame-600 to-flame-400 px-7 py-3.5 text-sm font-semibold text-white shadow-[0_10px_30px_-8px_rgba(236,102,24,.7)] transition hover:shadow-[0_14px_38px_-8px_rgba(236,102,24,.9)]"
            >
              Get a Quote
              <span className="transition-transform group-hover:translate-x-1">›</span>
            </Link>
            <a
              href="tel:+8801760651234"
              className="inline-flex items-center gap-2.5 rounded-full border border-white/20 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/10"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} className="h-4 w-4 text-flame-400">
                <path d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              01760 651234
            </a>
          </motion.div>

          <motion.dl variants={rise} className="mt-12 grid max-w-md grid-cols-3 gap-4 border-t border-white/10 pt-7">
            {TRUST.map((t) => (
              <div key={t.label}>
                <dt className="text-2xl font-bold text-flame-400 sm:text-3xl">{t.value}</dt>
                <dd className="mt-1 text-[11px] leading-tight text-white/50 sm:text-xs">{t.label}</dd>
              </div>
            ))}
          </motion.dl>
        </motion.div>

        {/* ── Visual ────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          style={{ rotateX: cardRotateX, rotateY: cardRotateY, transformStyle: "preserve-3d" }}
          className="relative"
        >
          {/* Photo card */}
          <div
            style={{ transform: "translateZ(0px)" }}
            className="relative overflow-hidden rounded-[1.75rem] border border-white/12 shadow-[0_40px_90px_-30px_rgba(0,0,0,.85)]"
          >
            <Image
              src="/hero-station.avif"
              alt="Industrial gas plant operated by Gas Buddy BD"
              width={1200}
              height={900}
              priority
              sizes="(max-width: 1024px) 100vw, 55vw"
              className="h-[300px] w-full object-cover sm:h-[400px] lg:h-[520px]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-900 via-navy-900/25 to-transparent" />

            {/* Caption pinned inside the card */}
            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7">
              <p className="text-[10px] font-semibold tracking-[0.2em] text-flame-400 uppercase">
                Reliable. Responsive. Right here.
              </p>
              <p className="mt-1.5 text-lg font-semibold text-white sm:text-xl">
                Turnkey industrial gas installations
              </p>
            </div>
          </div>

          {/* Floating HUD chips — the closest plane */}
          <motion.div
            style={{ x: chipsX, y: chipsY, transform: "translateZ(70px)" }}
            className="pointer-events-none absolute inset-0"
          >
            {/* Live pressure gauge */}
            <motion.div
              animate={{ y: [0, -11, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -top-5 -left-3 rounded-2xl border border-white/15 bg-navy-800/85 px-4 py-3 shadow-xl backdrop-blur-md sm:-left-6"
            >
              <div className="flex items-center gap-3">
                <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-flame-500/15">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} className="h-5 w-5 text-flame-400">
                    <circle cx="12" cy="13" r="7.5" />
                    <path d="M12 13l3.4-3.4M12 5.5V4" strokeLinecap="round" />
                  </svg>
                </span>
                <div>
                  <p className="text-[9px] tracking-widest text-white/45 uppercase">Line pressure</p>
                  <p className="text-sm font-bold text-white">
                    2.4 <span className="text-[10px] font-normal text-white/50">bar</span>
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Safety certification */}
            <motion.div
              animate={{ y: [0, 12, 0] }}
              transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut", delay: 0.7 }}
              className="absolute -right-2 bottom-16 rounded-2xl border border-white/15 bg-navy-800/85 px-4 py-3 shadow-xl backdrop-blur-md sm:-right-6"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-400/15">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} className="h-5 w-5 text-emerald-400">
                    <path d="M12 3l7 3v6c0 4.4-3 7.6-7 9-4-1.4-7-4.6-7-9V6z" strokeLinejoin="round" />
                    <path d="m9 12 2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <div>
                  <p className="text-[9px] tracking-widest text-white/45 uppercase">Compliance</p>
                  <p className="text-sm font-bold text-white">Safety Certified</p>
                </div>
              </div>
            </motion.div>

            {/* 24/7 support */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut", delay: 1.4 }}
              className="absolute -bottom-4 left-6 rounded-2xl border border-white/15 bg-flame-500 px-5 py-3 shadow-[0_14px_34px_-10px_rgba(236,102,24,.9)]"
            >
              <p className="text-[9px] tracking-widest text-white/75 uppercase">Support</p>
              <p className="text-sm font-bold text-white">24 / 7 On Call</p>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>

      {/* Fade into the next section */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white to-transparent" />
    </section>
  );
}
