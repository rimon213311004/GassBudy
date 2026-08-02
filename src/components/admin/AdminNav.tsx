"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

const LINKS = [
  { href: "/admin", label: "Dashboard", exact: true },
  { href: "/admin/inquiries", label: "All Knocks" },
  { href: "/admin/inquiries?group=quotes", label: "Quote Requests" },
  { href: "/admin/inquiries?group=contact", label: "Contact Messages" },
  { href: "/admin/users", label: "Clients" },
  { href: "/admin/activity", label: "Login Activity" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/categories", label: "Categories" },
];

export default function AdminNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const group = params.get("group") ?? "";

  return (
    <nav className="flex flex-col gap-1 px-3">
      {LINKS.map((link) => {
        const [linkPath, linkQuery = ""] = link.href.split("?");
        const linkGroup = new URLSearchParams(linkQuery).get("group") ?? "";

        // Inquiry links share a pathname, so the `group` param decides which
        // one is highlighted.
        const active = link.exact
          ? pathname === linkPath
          : pathname.startsWith(linkPath) && linkGroup === group;

        return (
          <Link
            key={link.href}
            href={link.href}
            className={`rounded-lg px-3 py-2.5 text-sm font-medium transition ${
              active
                ? "bg-flame-600 text-white"
                : "text-steel-200/70 hover:bg-white/5 hover:text-white"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
