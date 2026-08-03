"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SectionHeading } from "@/components/ui/Section";

type Division = {
  id: string;
  name: string;
  /** Only the head office has a real street address. */
  isOffice: boolean;
  label: string;
  address?: string;
  /** Marker position as a % of the map box, tuned to the SVG below. */
  x: number;
  y: number;
};

const PHONE = "01760 651234";

/**
 * Gas Buddy operates a single office in Dhaka and serves the remaining
 * divisions from there — the other markers are coverage areas, not branches.
 */
const DIVISIONS: Division[] = [
  {
    id: "dhaka",
    name: "Dhaka",
    isOffice: true,
    label: "Head Office",
    address: "House: 17, Road: 14, Block: L; Aftabnagar, Dhaka-1212",
    x: 46,
    y: 52,
  },
  { id: "chattogram", name: "Chattogram", isOffice: false, label: "Service coverage", x: 68, y: 74 },
  { id: "khulna", name: "Khulna", isOffice: false, label: "Service coverage", x: 30, y: 74 },
  { id: "rajshahi", name: "Rajshahi", isOffice: false, label: "Service coverage", x: 24, y: 40 },
  { id: "sylhet", name: "Sylhet", isOffice: false, label: "Service coverage", x: 76, y: 36 },
  { id: "barishal", name: "Barishal", isOffice: false, label: "Service coverage", x: 45, y: 80 },
  { id: "rangpur", name: "Rangpur", isOffice: false, label: "Service coverage", x: 30, y: 18 },
  { id: "mymensingh", name: "Mymensingh", isOffice: false, label: "Service coverage", x: 52, y: 32 },
];

export default function CountryPresence() {
  const [active, setActive] = useState<Division | null>(DIVISIONS[0]);

  return (
    <section id="presence" className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-[1300px] px-5 sm:px-8">
        <SectionHeading
          eyebrow="Gas Buddy On The Map"
          title="Explore Our Countrywide Presence"
          subtitle="One head office in Dhaka, serving all divisions of Bangladesh."
        />

        <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)] lg:gap-12">
          {/* Division list */}
          <div className="rounded-xl border border-steel-200 bg-steel-100/50 p-3">
            <ul className="divide-y divide-steel-200">
              {DIVISIONS.map((d) => (
                <li key={d.id}>
                  <button
                    onMouseEnter={() => setActive(d)}
                    onFocus={() => setActive(d)}
                    onClick={() => setActive(d)}
                    className={`w-full px-4 py-3.5 text-left text-sm font-semibold transition ${
                      active?.id === d.id
                        ? "text-flame-600"
                        : "text-navy-900 hover:text-flame-600"
                    }`}
                  >
                    {d.name}:{" "}
                    <span className="font-normal">
                      {d.isOffice ? "Gas Buddy BD (Head Office)" : d.label}
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            <a
              href="/contact"
              className="mt-3 block rounded-md bg-flame-500 px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-flame-600"
            >
              See All Locations
            </a>
          </div>

          {/* Map + detail */}
          <div>
            <div className="relative mx-auto aspect-[4/5] w-full max-w-md">
              <svg viewBox="0 0 100 125" className="h-full w-full" role="img" aria-label="Map of Bangladesh">
                {/* Simplified Bangladesh outline — indicative, not survey-accurate */}
                <path
                  d="M31 6 L44 5 L49 11 L58 9 L62 14 L59 21 L64 24 L74 22 L79 27 L76 34 L82 38 L86 33 L90 37 L85 46 L88 54 L83 60 L86 70 L80 79 L82 90 L76 96 L70 92 L66 99 L60 95 L56 104 L49 99 L44 106 L38 98 L33 103 L28 94 L31 84 L25 78 L28 70 L22 63 L26 55 L20 48 L23 39 L18 32 L24 26 L21 17 L27 12 Z"
                  className="fill-flame-500/90 stroke-white"
                  strokeWidth="0.6"
                  strokeLinejoin="round"
                />

                {DIVISIONS.map((d) => {
                  const isActive = active?.id === d.id;
                  return (
                    <g key={d.id}>
                      {isActive && (
                        <circle cx={d.x} cy={d.y * 1.25} r="4" className="fill-navy-900/30">
                          <animate attributeName="r" values="3;6;3" dur="2s" repeatCount="indefinite" />
                          <animate attributeName="opacity" values="0.6;0;0.6" dur="2s" repeatCount="indefinite" />
                        </circle>
                      )}
                      <circle
                        cx={d.x}
                        cy={d.y * 1.25}
                        r={d.isOffice ? (isActive ? 3.2 : 2.6) : isActive ? 2.6 : 1.8}
                        className={
                          d.isOffice
                            ? "cursor-pointer fill-navy-900 stroke-white"
                            : isActive
                              ? "cursor-pointer fill-navy-900"
                              : "cursor-pointer fill-white/80 hover:fill-navy-900"
                        }
                        strokeWidth={d.isOffice ? 0.8 : 0}
                        onMouseEnter={() => setActive(d)}
                        onClick={() => setActive(d)}
                      />
                    </g>
                  );
                })}
              </svg>

              {/* Floating label above the active marker */}
              <AnimatePresence>
                {active && (
                  <motion.span
                    key={active.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="pointer-events-none absolute -translate-x-1/2 -translate-y-[190%] rounded bg-navy-900 px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-white shadow-lg"
                    style={{ left: `${active.x}%`, top: `${active.y}%` }}
                  >
                    {active.name}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>

            {/* Detail card */}
            <div className="mt-6 rounded-xl border border-steel-200 bg-white p-6 shadow-sm">
              <AnimatePresence mode="wait">
                {active ? (
                  <motion.div
                    key={active.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                  >
                    <h3 className="text-xl font-bold text-navy-900">{active.name}</h3>

                    {active.isOffice ? (
                      <>
                        <p className="mt-1 text-sm font-semibold text-flame-600">
                          Gas Buddy BD — Head Office
                        </p>
                        <p className="mt-2 text-sm text-steel-500">{active.address}</p>
                      </>
                    ) : (
                      <>
                        <p className="mt-1 text-sm font-semibold text-flame-600">
                          Service coverage area
                        </p>
                        <p className="mt-2 text-sm text-steel-500">
                          Served nationwide from our Dhaka head office — we can reach
                          your door step. Just call or write us.
                        </p>
                      </>
                    )}

                    <a
                      href="tel:+8801760651234"
                      className="mt-2 inline-block text-sm font-semibold text-navy-900 transition hover:text-flame-600"
                    >
                      {PHONE}
                    </a>
                  </motion.div>
                ) : (
                  <div>
                    <h3 className="text-lg font-bold text-navy-900">Select a Division</h3>
                    <p className="mt-1 text-sm text-steel-500">
                      Details of the division will appear here when selected.
                    </p>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
