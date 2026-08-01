import Link from "next/link";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { formatDate, timeAgo } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string; q?: string }>;
}) {
  const { role, q } = await searchParams;
  await connectDB();

  const filter: Record<string, unknown> = {};
  if (role && role !== "all") filter.role = role;
  if (q) {
    filter.$or = [
      { name: { $regex: q, $options: "i" } },
      { email: { $regex: q, $options: "i" } },
      { company: { $regex: q, $options: "i" } },
    ];
  }

  const users = await User.find(filter)
    .sort({ lastLoginAt: -1, createdAt: -1 })
    .limit(200)
    .lean();

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-bold text-navy-900">
          Clients
        </h1>
        <p className="mt-1 text-sm text-steel-500">
          Everyone with an account — when they last signed in and how often they&apos;ve knocked.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        {["all", "client", "admin"].map((r) => (
          <Link
            key={r}
            href={r === "all" ? "/admin/users" : `/admin/users?role=${r}`}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
              (role || "all") === r
                ? "bg-navy-800 text-white"
                : "bg-white text-steel-500 hover:bg-steel-200/60"
            }`}
          >
            {r}
          </Link>
        ))}
      </div>

      <form className="flex gap-2" action="/admin/users">
        {role && role !== "all" && <input type="hidden" name="role" value={role} />}
        <input
          name="q"
          defaultValue={q ?? ""}
          placeholder="Search name, email or company…"
          className="w-full max-w-md rounded-lg border border-steel-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-flame-500"
        />
        <button className="rounded-lg bg-navy-800 px-5 py-2.5 text-sm font-semibold text-white">
          Search
        </button>
      </form>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="border-b border-steel-200 bg-steel-100/60">
            <tr className="text-xs tracking-wide text-steel-500 uppercase">
              <th className="px-5 py-3 font-semibold">Client</th>
              <th className="px-5 py-3 font-semibold">Role</th>
              <th className="px-5 py-3 font-semibold">Last login</th>
              <th className="px-5 py-3 font-semibold">Logins</th>
              <th className="px-5 py-3 font-semibold">Knocks</th>
              <th className="px-5 py-3 font-semibold">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-steel-200">
            {users.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-16 text-center text-steel-500">
                  No accounts match this filter.
                </td>
              </tr>
            ) : (
              users.map((row) => {
                const u = row as unknown as {
                  _id: string;
                  name: string;
                  email: string;
                  company?: string;
                  role: string;
                  status: string;
                  lastLoginAt?: string;
                  lastLoginIp?: string;
                  loginCount?: number;
                  inquiryCount?: number;
                  createdAt: string;
                };
                return (
                  <tr key={String(u._id)} className="transition hover:bg-steel-100/50">
                    <td className="px-5 py-4">
                      <Link href={`/admin/users/${u._id}`} className="group flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy-800 text-xs font-bold text-white">
                          {u.name.charAt(0).toUpperCase()}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate font-semibold text-navy-900 group-hover:text-flame-600">
                            {u.name}
                            {u.status === "suspended" && (
                              <span className="ml-2 rounded bg-red-50 px-1.5 py-0.5 text-[10px] font-bold text-red-700">
                                SUSPENDED
                              </span>
                            )}
                          </span>
                          <span className="block truncate text-xs text-steel-500">
                            {u.company ? `${u.company} · ` : ""}
                            {u.email}
                          </span>
                        </span>
                      </Link>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                          u.role === "admin"
                            ? "bg-flame-600/10 text-flame-600"
                            : "bg-steel-100 text-steel-500"
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-navy-800">{timeAgo(u.lastLoginAt)}</span>
                      <span className="block text-xs text-steel-500">
                        {u.lastLoginIp ? `IP ${u.lastLoginIp}` : "—"}
                      </span>
                    </td>
                    <td className="px-5 py-4 font-semibold text-navy-900">
                      {u.loginCount ?? 0}
                    </td>
                    <td className="px-5 py-4 font-semibold text-flame-600">
                      {u.inquiryCount ?? 0}
                    </td>
                    <td className="px-5 py-4 text-xs text-steel-500">
                      {formatDate(u.createdAt)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
