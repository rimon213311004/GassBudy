import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import LogoutButton from "@/components/admin/LogoutButton";
import AdminNav from "@/components/admin/AdminNav";
import NotificationBell from "@/components/admin/NotificationBell";
import Logo from "@/components/ui/Logo";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Middleware already guards this, but a server-side check keeps the page
  // safe if the matcher is ever changed.
  const session = await getSession();
  if (!session) redirect("/login?next=/admin");
  if (session.role !== "admin") redirect("/account");

  return (
    <div className="min-h-screen bg-steel-100">
      <div className="mx-auto flex max-w-[1600px]">
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-navy-800 lg:flex">
          <div className="px-5 py-6">
            <Logo variant="light" width={180} />
            <span className="mt-2 block text-[10px] tracking-[0.2em] text-steel-200/50">
              ADMIN PANEL
            </span>
          </div>

          <AdminNav />

          <div className="mt-auto border-t border-white/10 p-4">
            <p className="truncate text-sm font-medium text-white">{session.name}</p>
            <p className="truncate text-xs text-steel-200/50">{session.email}</p>
            <LogoutButton />
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          {/* Top bar — carries the notification tray on every admin page */}
          <header className="sticky top-0 z-40 flex items-center gap-3 bg-navy-800 px-4 py-3 sm:px-6 lg:px-8">
            <Link href="/" className="lg:hidden">
              <Logo variant="light" width={130} />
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
