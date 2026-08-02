"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Logo from "@/components/ui/Logo";

type Leaf = { label: string; href: string };
type NavItem = {
  label: string;
  href?: string;
  /** Single-column dropdown */
  submenu?: Leaf[];
  /** Full-width mega menu, grouped into columns */
  mega?: { heading: string; href: string; items: Leaf[] }[];
};

const NAV: NavItem[] = [
  { label: "Home", href: "/" },
  {
    label: "About Us",
    submenu: [
      { label: "Message From CEO", href: "/#ceo" },
      { label: "Our Service", href: "/#services" },
      { label: "Our Presence", href: "/#presence" },
      { label: "Download Brochure", href: "/api/brochure" },
    ],
  },
  {
    label: "Products",
    // Exactly the category tabs from gasbuddybd.com/shop-full.html
    submenu: [
      { label: "INDUSTRIAL SOLUTION", href: "/products?category=industrial-solution" },
      { label: "AUTO GAS SOLUTION", href: "/products?category=auto-gas-solution" },
      { label: "HOUSEHOLD LPG SOLUTION", href: "/products?category=household-lpg-solution" },
      { label: "LPG", href: "/products?category=lpg" },
      { label: "Factory", href: "/products?category=factory" },
    ],
  },
  {
    label: "Projects",
    submenu: [
      { label: "All Projects", href: "/projects" },
      { label: "Industries", href: "/projects?type=industries" },
      { label: "Domestic", href: "/projects?type=domestic" },
      { label: "Restaurants", href: "/projects?type=restaurants" },
      { label: "Auto GAS Station", href: "/projects?type=auto-gas-station" },
    ],
  },
  { label: "Contact Us", href: "/contact" },
];

const HOTLINE = "01760 651234";
const HOTLINE_TEL = "+8801760651234";

function Caret({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 12 12"
      aria-hidden
      className={`h-3 w-3 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
    >
      <path d="M2 4.5 6 8.5 10 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Navbar({
  session,
}: {
  session?: { name?: string; email?: string; role?: string } | null;
}) {
  const [open, setOpen] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSub, setMobileSub] = useState<string | null>(null);
  const [showNumber, setShowNumber] = useState(false);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 bg-steel-500/95 shadow-lg backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-2.5 sm:px-6 lg:px-8">
          <Logo href="/" width={120} variant="light" className="shrink-0" />

          {/* Desktop nav */}
          <nav
            className="hidden items-center xl:flex"
            onMouseLeave={() => setOpen(null)}
          >
            {NAV.map((entry) => {
              const hasChildren = Boolean(entry.submenu || entry.mega);
              const isOpen = open === entry.label;

              return (
                <div
                  key={entry.label}
                  className="static"
                  onMouseEnter={() => setOpen(hasChildren ? entry.label : null)}
                >
                  {entry.href && !hasChildren ? (
                    <Link
                      href={entry.href}
                      className="block px-3 py-5 text-sm font-medium whitespace-nowrap text-white/90 transition hover:text-white"
                    >
                      {entry.label}
                    </Link>
                  ) : (
                    <button
                      className="flex items-center gap-1.5 px-3 py-5 text-sm font-medium whitespace-nowrap text-white/90 transition hover:text-white"
                      aria-expanded={isOpen}
                    >
                      {entry.label}
                      <Caret open={isOpen} />
                    </button>
                  )}

                  <AnimatePresence>
                    {isOpen && entry.submenu && (
                      <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.16 }}
                        className="absolute top-full z-50 w-72 rounded-b-md bg-white py-3 shadow-xl"
                      >
                        {entry.submenu.map((leaf) => (
                          <Link
                            key={leaf.label}
                            href={leaf.href}
                            className="block px-6 py-2.5 text-sm text-navy-900 transition hover:bg-steel-100 hover:text-flame-600"
                          >
                            {leaf.label}
                          </Link>
                        ))}
                      </motion.div>
                    )}

                    {isOpen && entry.mega && (
                      <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.18 }}
                        className="absolute inset-x-0 top-full z-50 bg-white shadow-2xl"
                      >
                        <div className="mx-auto grid max-w-[1400px] grid-cols-5 gap-8 px-10 py-10">
                          {entry.mega.map((col) => (
                            <div key={col.heading}>
                              <Link
                                href={col.href}
                                className="block text-base font-semibold text-navy-900 transition hover:text-flame-600"
                              >
                                {col.heading}
                              </Link>
                              <ul className="mt-4 space-y-2.5">
                                {col.items.map((leaf) => (
                                  <li key={leaf.label}>
                                    <Link
                                      href={leaf.href}
                                      className="text-sm text-steel-500 transition hover:text-flame-600"
                                    >
                                      {leaf.label}
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </nav>

          {/* Right cluster */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <a
              href={`tel:${HOTLINE_TEL}`}
              onMouseEnter={() => setShowNumber(true)}
              onMouseLeave={() => setShowNumber(false)}
              className="hidden items-center gap-2 rounded-full bg-flame-500 py-2 pr-4 pl-2 text-white transition hover:bg-flame-600 sm:flex"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20">
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
              </span>
              <span className="text-sm font-semibold whitespace-nowrap">
                {showNumber ? HOTLINE : "Hotline"}
              </span>
            </a>

            {session ? (
              <Link
                href={session.role === "admin" ? "/admin" : "/account"}
                className="rounded-full border border-white/30 px-4 py-2 text-sm font-medium whitespace-nowrap text-white transition hover:bg-white/10"
              >
                {session.role === "admin" ? "Dashboard" : "My Account"}
              </Link>
            ) : (
              <Link
                href="/login"
                className="hidden rounded-full border border-white/30 px-4 py-2 text-sm font-medium whitespace-nowrap text-white transition hover:bg-white/10 sm:block"
              >
                Sign in
              </Link>
            )}

            {/* Admin entry point. Middleware guards /admin, so non-admins
                landing here are sent to the login gate. */}
            {session?.role !== "admin" && (
              <Link
                href="/login?next=/admin"
                className="hidden items-center gap-1.5 rounded-full bg-navy-900 px-4 py-2 text-sm font-semibold whitespace-nowrap text-white transition hover:bg-navy-700 sm:inline-flex"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} className="h-4 w-4 text-flame-400">
                  <path d="M12 3l7 3v6c0 4.4-3 7.6-7 9-4-1.4-7-4.6-7-9V6z" strokeLinejoin="round" />
                  <circle cx="12" cy="11" r="2.2" />
                  <path d="M12 13.2V15" strokeLinecap="round" />
                </svg>
                Admin
              </Link>
            )}

            <button
              onClick={() => {
                setMobileOpen((v) => !v);
                setMobileSub(null);
              }}
              aria-label="Toggle menu"
              className="flex flex-col gap-1.5 p-2 xl:hidden"
            >
              <span className={`block h-0.5 w-6 bg-white transition-all ${mobileOpen ? "translate-y-2 rotate-45" : ""}`} />
              <span className={`block h-0.5 w-6 bg-white transition-all ${mobileOpen ? "opacity-0" : ""}`} />
              <span className={`block h-0.5 w-6 bg-white transition-all ${mobileOpen ? "-translate-y-2 -rotate-45" : ""}`} />
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="overflow-hidden border-t border-white/10 bg-navy-900 xl:hidden"
            >
              <nav className="max-h-[calc(100vh-70px)] overflow-y-auto px-4 py-3">
                {NAV.map((entry) => {
                  const children =
                    entry.submenu ??
                    entry.mega?.flatMap((c) => [
                      { label: c.heading, href: c.href },
                      ...c.items,
                    ]);

                  if (!children) {
                    return (
                      <Link
                        key={entry.label}
                        href={entry.href!}
                        onClick={() => setMobileOpen(false)}
                        className="block rounded px-3 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
                      >
                        {entry.label}
                      </Link>
                    );
                  }

                  const expanded = mobileSub === entry.label;
                  return (
                    <div key={entry.label}>
                      <button
                        onClick={() => setMobileSub(expanded ? null : entry.label)}
                        className="flex w-full items-center justify-between rounded px-3 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
                      >
                        {entry.label}
                        <Caret open={expanded} />
                      </button>
                      {expanded && (
                        <div className="mt-1 mb-2 space-y-1 rounded bg-white/5 py-2 pr-3 pl-6">
                          {children.map((leaf, i) => (
                            <Link
                              key={`${leaf.label}-${i}`}
                              href={leaf.href}
                              onClick={() => setMobileOpen(false)}
                              className="block px-2 py-1.5 text-xs text-white/80 hover:text-flame-400"
                            >
                              {leaf.label}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}

                <div className="mt-4 flex flex-col gap-2 border-t border-white/10 pt-4">
                  <a
                    href={`tel:${HOTLINE_TEL}`}
                    className="rounded-full bg-flame-500 px-4 py-2.5 text-center text-sm font-semibold text-white"
                  >
                    Hotline: {HOTLINE}
                  </a>
                  <Link
                    href={session ? (session.role === "admin" ? "/admin" : "/account") : "/login"}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-full border border-white/25 px-4 py-2.5 text-center text-sm font-semibold text-white"
                  >
                    {session ? (session.role === "admin" ? "Dashboard" : "My Account") : "Sign in"}
                  </Link>
                  {session?.role !== "admin" && (
                    <Link
                      href="/login?next=/admin"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-full bg-white/10 px-4 py-2.5 text-center text-sm font-semibold text-white"
                    >
                      Admin
                    </Link>
                  )}
                </div>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Spacer for the fixed header */}
      <div className="h-[60px] sm:h-[64px]" />
    </>
  );
}
