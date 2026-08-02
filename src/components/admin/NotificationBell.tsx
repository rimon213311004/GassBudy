"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { timeAgo } from "@/lib/format";

type Knock = {
  _id: string;
  name: string;
  email: string;
  company?: string;
  source: string;
  subject?: string;
  message: string;
  productName?: string;
  createdAt: string;
  user: { _id: string; name?: string } | null;
};

const POLL_MS = 20_000;

const SOURCE_LABEL: Record<string, string> = {
  contact: "Contact message",
  product: "Product quote request",
  quote: "Quote request",
  service: "Service enquiry",
  ceo: "Message to CEO",
};

export default function NotificationBell() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [unseen, setUnseen] = useState(0);
  const [recent, setRecent] = useState<Knock[]>([]);
  const prevUnseen = useRef(0);
  const panelRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/notifications", { cache: "no-store" });
      if (!res.ok) return;
      const { data } = await res.json();

      setUnseen(data.unseen);
      setRecent(data.recent);

      // A new knock arrived since the last poll — surface it.
      if (data.unseen > prevUnseen.current && prevUnseen.current !== 0) {
        ping();
        if (typeof Notification !== "undefined" && Notification.permission === "granted") {
          new Notification("New knock on Gas Buddy BD", {
            body: `${data.unseen} inquiry${data.unseen === 1 ? "" : "ies"} waiting`,
            icon: "/brand/logo.png",
          });
        }
      }
      prevUnseen.current = data.unseen;
    } catch {
      // Silent — the bell must never break the dashboard.
    }
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(load, POLL_MS);
    // Refresh immediately when the admin returns to the tab.
    const onVisible = () => document.visibilityState === "visible" && load();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [load]);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  async function markAllSeen() {
    await fetch("/api/admin/notifications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    setUnseen(0);
    prevUnseen.current = 0;
    setRecent([]);
    router.refresh();
  }

  function requestDesktop() {
    if (typeof Notification !== "undefined" && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }

  return (
    <div ref={panelRef} className="relative">
      <button
        onClick={() => {
          setOpen((v) => !v);
          requestDesktop();
        }}
        aria-label={`Notifications${unseen ? ` (${unseen} unread)` : ""}`}
        className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-5 w-5">
          <path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M13.7 21a2 2 0 0 1-3.4 0" strokeLinecap="round" />
        </svg>

        {unseen > 0 && (
          <>
            <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-flame-500 px-1 text-[10px] font-bold text-white">
              {unseen > 99 ? "99+" : unseen}
            </span>
            <span className="absolute -top-0.5 -right-0.5 h-5 w-5 animate-ping rounded-full bg-flame-500/60" />
          </>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.16 }}
            className="absolute right-0 z-50 mt-2 w-[22rem] overflow-hidden rounded-xl border border-steel-200 bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-steel-200 px-4 py-3">
              <p className="text-sm font-semibold text-navy-900">
                Notifications {unseen > 0 && <span className="text-flame-600">({unseen})</span>}
              </p>
              {unseen > 0 && (
                <button
                  onClick={markAllSeen}
                  className="text-xs font-semibold text-flame-600 hover:underline"
                >
                  Mark all seen
                </button>
              )}
            </div>

            {recent.length === 0 ? (
              <p className="px-4 py-10 text-center text-sm text-steel-500">
                Nothing new. You&apos;re all caught up.
              </p>
            ) : (
              <ul className="max-h-96 divide-y divide-steel-200 overflow-y-auto">
                {recent.map((k) => (
                  <li key={k._id}>
                    <Link
                      href={`/admin/inquiries/${k._id}`}
                      onClick={() => setOpen(false)}
                      className="block px-4 py-3 transition hover:bg-steel-100/70"
                    >
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 shrink-0 rounded-full bg-flame-500" />
                        <p className="truncate text-sm font-semibold text-navy-900">
                          {k.name}
                        </p>
                        <span className="ml-auto shrink-0 text-[11px] text-steel-500">
                          {timeAgo(k.createdAt)}
                        </span>
                      </div>
                      <p className="mt-0.5 pl-4 text-[11px] font-medium text-flame-600">
                        {SOURCE_LABEL[k.source] ?? k.source}
                        {k.productName ? ` · ${k.productName}` : ""}
                      </p>
                      <p className="mt-0.5 line-clamp-2 pl-4 text-xs text-steel-500">
                        {k.message}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            )}

            <Link
              href="/admin/inquiries"
              onClick={() => setOpen(false)}
              className="block border-t border-steel-200 px-4 py-3 text-center text-xs font-semibold text-flame-600 hover:bg-steel-100/70"
            >
              View all inquiries →
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
