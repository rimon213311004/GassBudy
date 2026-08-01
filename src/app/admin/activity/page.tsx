import Link from "next/link";
import connectDB from "@/lib/db";
import LoginActivity from "@/models/LoginActivity";
import { formatDate, timeAgo } from "@/lib/format";

export const dynamic = "force-dynamic";

const FILTERS = [
  { key: "all", label: "All", query: {} },
  { key: "login", label: "Logins", query: { event: "login" } },
  { key: "signup", label: "Signups", query: { event: "signup" } },
  { key: "logout", label: "Logouts", query: { event: "logout" } },
  { key: "failed", label: "Failed", query: { success: "false" } },
];

export default async function ActivityPage({
  searchParams,
}: {
  searchParams: Promise<{ event?: string; success?: string; q?: string }>;
}) {
  const { event, success, q } = await searchParams;
  await connectDB();

  const filter: Record<string, unknown> = {};
  if (event) filter.event = event;
  if (success === "false") filter.success = false;
  if (q) filter.email = { $regex: q, $options: "i" };

  const activity = await LoginActivity.find(filter)
    .populate("user", "name email company role")
    .sort({ createdAt: -1 })
    .limit(200)
    .lean();

  const activeKey = success === "false" ? "failed" : (event ?? "all");

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-bold text-navy-900">
          Login Activity
        </h1>
        <p className="mt-1 text-sm text-steel-500">
          Every sign-in, sign-up, sign-out and failed attempt — newest first.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        {FILTERS.map((f) => {
          const qs = new URLSearchParams(f.query as Record<string, string>).toString();
          return (
            <Link
              key={f.key}
              href={qs ? `/admin/activity?${qs}` : "/admin/activity"}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                activeKey === f.key
                  ? "bg-navy-800 text-white"
                  : "bg-white text-steel-500 hover:bg-steel-200/60"
              }`}
            >
              {f.label}
            </Link>
          );
        })}
      </div>

      <form className="flex gap-2" action="/admin/activity">
        {event && <input type="hidden" name="event" value={event} />}
        {success && <input type="hidden" name="success" value={success} />}
        <input
          name="q"
          defaultValue={q ?? ""}
          placeholder="Filter by email…"
          className="w-full max-w-md rounded-lg border border-steel-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-flame-500"
        />
        <button className="rounded-lg bg-navy-800 px-5 py-2.5 text-sm font-semibold text-white">
          Search
        </button>
      </form>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="border-b border-steel-200 bg-steel-100/60">
            <tr className="text-xs tracking-wide text-steel-500 uppercase">
              <th className="px-5 py-3 font-semibold">User</th>
              <th className="px-5 py-3 font-semibold">Event</th>
              <th className="px-5 py-3 font-semibold">IP</th>
              <th className="px-5 py-3 font-semibold">Browser</th>
              <th className="px-5 py-3 font-semibold">When</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-steel-200">
            {activity.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-16 text-center text-steel-500">
                  No activity recorded yet.
                </td>
              </tr>
            ) : (
              activity.map((row) => {
                const a = row as unknown as {
                  _id: string;
                  name?: string;
                  email: string;
                  role?: string;
                  event: string;
                  success: boolean;
                  reason?: string;
                  ip: string;
                  userAgent: string;
                  createdAt: string;
                  user: { _id: string; name?: string; company?: string } | null;
                };
                return (
                  <tr key={String(a._id)} className="transition hover:bg-steel-100/50">
                    <td className="px-5 py-3">
                      {a.user ? (
                        <Link
                          href={`/admin/users/${a.user._id}`}
                          className="font-semibold text-navy-900 hover:text-flame-600"
                        >
                          {a.name || a.email}
                        </Link>
                      ) : (
                        <span className="font-semibold text-steel-500">
                          {a.name || a.email}
                        </span>
                      )}
                      <span className="block text-xs text-steel-500">{a.email}</span>
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                          !a.success
                            ? "bg-red-50 text-red-700"
                            : a.event === "signup"
                              ? "bg-emerald-50 text-emerald-700"
                              : a.event === "logout"
                                ? "bg-steel-100 text-steel-500"
                                : "bg-blue-50 text-blue-700"
                        }`}
                      >
                        {a.success ? a.event : "failed"}
                      </span>
                      {a.reason && (
                        <span className="mt-1 block text-xs text-red-600">{a.reason}</span>
                      )}
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-navy-800">{a.ip}</td>
                    <td className="max-w-[260px] truncate px-5 py-3 text-xs text-steel-500">
                      {a.userAgent}
                    </td>
                    <td className="px-5 py-3 text-xs whitespace-nowrap text-steel-500">
                      {timeAgo(a.createdAt)}
                      <span className="block">{formatDate(a.createdAt)}</span>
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
