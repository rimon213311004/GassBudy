import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import AdminShell from "@/components/admin/AdminShell";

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
    <AdminShell session={{ name: session.name, email: session.email }}>
      {children}
    </AdminShell>
  );
}
