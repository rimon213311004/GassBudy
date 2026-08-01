import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import LogoutButton from "@/components/admin/LogoutButton";
import AdminNav from "@/components/admin/AdminNav";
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

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
