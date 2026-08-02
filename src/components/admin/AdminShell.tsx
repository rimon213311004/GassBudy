"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import AdminNav from "./AdminNav";
import LogoutButton from "./LogoutButton";
import NotificationBell from "./NotificationBell";
import Logo from "@/components/ui/Logo";

/**
 * Responsive admin chrome: a fixed sidebar from lg up, a slide-over drawer
 * below it. The drawer closes on navigation so it never traps the user.
 */
export default function AdminShell({
  session,
  children,
}: {
  session: { name: string; email: string };
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const sidebarBody = (
    <>
      <div className="px-5 py-6">
        <Logo variant="light" width={160} />
        <span className="mt-2 block text-[10px] tracking-[0.2em] text-steel-200/50">
          ADMIN PANEL
        </span>
      </div>

      <Suspense fallback={<div className="h-64" />}>
        <AdminNav />
      </Suspense>

      <div className="mt-auto border-t border-white/10 p-4">
        <p className="truncate text-sm font-medium text-white">{session.name}</p>
        <p className="truncate text-xs text-steel-200/50">{session.email}</p>
        <LogoutButton />
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-steel-100">
      <div className="mx-auto flex max-w-[1600px]">
        {/* Desktop sidebar */}
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-navy-800 lg:flex">
          {sidebarBody}
        </aside>

        {/* Mobile drawer */}
        <AnimatePresence>
          {open && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setOpen(false)}
                className="fixed inset-0 z-50 bg-black/50 lg:hidden"
              />
              <motion.aside
                key={pathname}
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "tween", duration: 0.24 }}
                className="fixed inset-y-0 left-0 z-50 flex w-64 flex-col overflow-y-auto bg-navy-800 lg:hidden"
                onClick={(e) => {
                  // Any link tap inside should dismiss the drawer.
                  if ((e.target as HTMLElement).closest("a")) setOpen(false);
                }}
              >
                {sidebarBody}
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-40 flex items-center gap-3 bg-navy-800 px-4 py-3 sm:px-6 lg:px-8">
            <button
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              className="flex flex-col gap-1.5 p-2 lg:hidden"
            >
              <span className="block h-0.5 w-6 bg-white" />
              <span className="block h-0.5 w-6 bg-white" />
              <span className="block h-0.5 w-6 bg-white" />
            </button>

            <Link href="/" className="lg:hidden">
              <Logo variant="light" width={110} />
            </Link>

            <Link
              href="/"
              className="hidden text-xs font-medium text-steel-200/60 transition hover:text-white lg:block"
            >
              ← Back to website
            </Link>

            <div className="ml-auto flex items-center gap-3">
              <NotificationBell />
              <div className="hidden text-right sm:block">
                <p className="truncate text-sm font-medium text-white">{session.name}</p>
                <p className="truncate text-[11px] text-steel-200/50">{session.email}</p>
              </div>
            </div>
          </header>

          <main className="px-4 py-6 sm:px-6 lg:px-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
