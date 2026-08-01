import Link from "next/link";
import connectDB from "@/lib/db";
import User from "@/models/User";
import Product from "@/models/Product";
import Inquiry from "@/models/Inquiry";
import LoginActivity from "@/models/LoginActivity";
import StatCard from "@/components/admin/StatCard";
import { formatDate, timeAgo } from "@/lib/format";

export const dynamic = "force-dynamic";

type PopulatedUser = { _id: string; name?: string; email?: string; company?: string } | null;

export default async function AdminDashboard() {
  await connectDB();

  const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const since7d = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [
    totalClients,
    totalProducts,
    totalInquiries,
    newInquiries,
    inquiries24h,
    logins24h,
    failedLogins7d,
    recentLogins,
    recentKnocks,
  ] = await Promise.all([
    User.countDocuments({ role: "client" }),
    Product.countDocuments({ isActive: true }),
    Inquiry.countDocuments(),
    Inquiry.countDocuments({ status: "new" }),
    Inquiry.countDocuments({ createdAt: { $gte: since24h } }),
    LoginActivity.countDocuments({
      event: { $in: ["login", "signup"] },
      success: true,
      createdAt: { $gte: since24h },
    }),
    LoginActivity.countDocuments({ success: false, createdAt: { $gte: since7d } }),
    LoginActivity.find({ event: { $in: ["login", "signup"] }, success: true })
      .populate("user", "name email company")
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
    Inquiry.find()
      .populate("user", "name email company")
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
  ]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-bold text-navy-900">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-steel-500">
          Who knocked, who logged in, and what&apos;s live on the site.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="New knocks"
          value={newInquiries}
          sub="Unread client inquiries"
          href="/admin/inquiries?status=new"
          accent="flame"
        />
        <StatCard
          label="Knocks (24h)"
          value={inquiries24h}
          sub={`${totalInquiries} all time`}
          href="/admin/inquiries"
        />
        <StatCard
          label="Logins (24h)"
          value={logins24h}
          sub="Successful sign-ins"
          href="/admin/activity"
          accent="green"
        />
        <StatCard
          label="Failed logins (7d)"
          value={failedLogins7d}
          sub="Wrong password or unknown email"
          href="/admin/activity?success=false"
          accent={failedLogins7d > 0 ? "red" : "navy"}
        />
        <StatCard label="Registered clients" value={totalClients} href="/admin/users" />
        <StatCard label="Live products" value={totalProducts} href="/admin/products" />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        {/* WHICH CLIENT KNOCKED */}
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-steel-200 px-5 py-4">
            <h2 className="font-semibold text-navy-900">Latest client knocks</h2>
            <Link href="/admin/inquiries" className="text-xs font-semibold text-flame-600 hover:underline">
              View all →
            </Link>
          </div>

          {recentKnocks.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-steel-500">
              No inquiries yet.
            </p>
          ) : (
            <ul className="divide-y divide-steel-200">
              {recentKnocks.map((knock) => {
                const k = knock as unknown as {
                  _id: string;
                  name: string;
                  email: string;
                  company?: string;
                  status: string;
                  source: string;
                  message: string;
                  productName?: string;
                  createdAt: string;
                  user: PopulatedUser;
                };
                return (
                  <li key={String(k._id)}>
                    <Link
                      href={`/admin/inquiries/${k._id}`}
                      className="flex gap-3 px-5 py-4 transition hover:bg-steel-100/60"
                    >
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                          k.status === "new" ? "bg-flame-500" : "bg-steel-200"
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline gap-x-2">
                          <p className="truncate text-sm font-semibold text-navy-900">
                            {k.name}
                          </p>
                          {k.user ? (
                            <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                              REGISTERED
                            </span>
                          ) : (
                            <span className="rounded bg-steel-100 px-1.5 py-0.5 text-[10px] font-semibold text-steel-500">
                              GUEST
                            </span>
                          )}
                        </div>
                        <p className="truncate text-xs text-steel-500">
                          {k.company ? `${k.company} · ` : ""}
                          {k.email}
                        </p>
                        <p className="mt-1 line-clamp-1 text-xs text-steel-500">
                          {k.productName ? `[${k.productName}] ` : ""}
                          {k.message}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs whitespace-nowrap text-steel-500">
                        {timeAgo(k.createdAt)}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* WHICH USER LOGGED IN */}
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-steel-200 px-5 py-4">
            <h2 className="font-semibold text-navy-900">Who logged in</h2>
            <Link href="/admin/activity" className="text-xs font-semibold text-flame-600 hover:underline">
              View all →
            </Link>
          </div>

          {recentLogins.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-steel-500">
              No sign-ins recorded yet.
            </p>
          ) : (
            <ul className="divide-y divide-steel-200">
              {recentLogins.map((entry) => {
                const e = entry as unknown as {
                  _id: string;
                  name?: string;
                  email: string;
                  role?: string;
                  event: string;
                  ip: string;
                  createdAt: string;
                  user: PopulatedUser;
                };
                return (
                  <li key={String(e._id)} className="flex gap-3 px-5 py-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy-800 text-xs font-bold text-white">
                      {(e.name || e.email).charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-x-2">
                        <p className="truncate text-sm font-semibold text-navy-900">
                          {e.name || e.email}
                        </p>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                            e.role === "admin"
                              ? "bg-flame-600/10 text-flame-600"
                              : "bg-steel-100 text-steel-500"
                          }`}
                        >
                          {(e.role || "client").toUpperCase()}
                        </span>
                        {e.event === "signup" && (
                          <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                            NEW
                          </span>
                        )}
                      </div>
                      <p className="truncate text-xs text-steel-500">{e.email}</p>
                      <p className="mt-0.5 text-xs text-steel-500">IP {e.ip}</p>
                    </div>
                    <span className="shrink-0 text-xs whitespace-nowrap text-steel-500">
                      {timeAgo(e.createdAt)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <p className="text-center text-xs text-steel-500">
        Snapshot generated {formatDate(new Date())}
      </p>
    </div>
  );
}
