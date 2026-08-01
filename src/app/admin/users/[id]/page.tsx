import Link from "next/link";
import { notFound } from "next/navigation";
import connectDB from "@/lib/db";
import User from "@/models/User";
import Inquiry from "@/models/Inquiry";
import LoginActivity from "@/models/LoginActivity";
import UserActions from "@/components/admin/UserActions";
import { formatDate, timeAgo } from "@/lib/format";
import { serialize } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function UserDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await connectDB();

  const doc = await User.findById(id).lean();
  if (!doc) notFound();

  const u = serialize(doc) as unknown as {
    _id: string;
    name: string;
    email: string;
    phone?: string;
    company?: string;
    role: string;
    status: string;
    lastLoginAt?: string;
    lastLoginIp?: string;
    loginCount?: number;
    inquiryCount?: number;
    createdAt: string;
  };

  // Match on id OR email so pre-registration knocks still surface here.
  const [knocks, logins] = await Promise.all([
    Inquiry.find({ $or: [{ user: id }, { email: u.email }] })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean(),
    LoginActivity.find({ $or: [{ user: id }, { email: u.email }] })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean(),
  ]);

  return (
    <div className="space-y-6">
      <Link href="/admin/users" className="text-sm font-semibold text-flame-600 hover:underline">
        ← Back to clients
      </Link>

      <div className="grid gap-6 lg:grid-cols-3">
        <aside className="space-y-6">
          <section className="card p-6 text-center">
            <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-navy-800 text-2xl font-bold text-white">
              {u.name.charAt(0).toUpperCase()}
            </span>
            <h1 className="mt-4 text-xl font-bold text-navy-900">{u.name}</h1>
            <p className="text-sm text-steel-500">{u.email}</p>

            <div className="mt-3 flex justify-center gap-2">
              <span
                className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                  u.role === "admin"
                    ? "bg-flame-600/10 text-flame-600"
                    : "bg-steel-100 text-steel-500"
                }`}
              >
                {u.role}
              </span>
              <span
                className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                  u.status === "active"
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-red-50 text-red-700"
                }`}
              >
                {u.status}
              </span>
            </div>

            <dl className="mt-6 grid grid-cols-2 gap-3 text-left">
              <Stat label="Logins" value={u.loginCount ?? 0} />
              <Stat label="Knocks" value={u.inquiryCount ?? 0} />
            </dl>

            <dl className="mt-6 space-y-3 text-left text-sm">
              {u.phone && <Row label="Phone" value={u.phone} />}
              {u.company && <Row label="Company" value={u.company} />}
              <Row label="Last login" value={formatDate(u.lastLoginAt)} />
              <Row label="Last IP" value={u.lastLoginIp || "—"} />
              <Row label="Joined" value={formatDate(u.createdAt)} />
            </dl>
          </section>

          <UserActions id={u._id} role={u.role} status={u.status} />
        </aside>

        <div className="space-y-6 lg:col-span-2">
          <section className="card overflow-hidden">
            <h2 className="border-b border-steel-200 px-5 py-4 font-semibold text-navy-900">
              Their knocks ({knocks.length})
            </h2>
            {knocks.length === 0 ? (
              <p className="px-5 py-10 text-center text-sm text-steel-500">
                This client hasn&apos;t sent any inquiries yet.
              </p>
            ) : (
              <ul className="divide-y divide-steel-200">
                {knocks.map((row) => {
                  const k = row as unknown as {
                    _id: string;
                    subject?: string;
                    message: string;
                    status: string;
                    source: string;
                    productName?: string;
                    createdAt: string;
                  };
                  return (
                    <li key={String(k._id)}>
                      <Link
                        href={`/admin/inquiries/${k._id}`}
                        className="block px-5 py-4 transition hover:bg-steel-100/60"
                      >
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-steel-100 px-2 py-0.5 text-[10px] font-bold text-steel-500 uppercase">
                            {k.source}
                          </span>
                          <span className="text-xs font-semibold text-flame-600 uppercase">
                            {k.status}
                          </span>
                          <span className="ml-auto text-xs text-steel-500">
                            {timeAgo(k.createdAt)}
                          </span>
                        </div>
                        <p className="mt-1.5 line-clamp-2 text-sm text-navy-800">
                          {k.subject ? <strong>{k.subject} — </strong> : null}
                          {k.message}
                        </p>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="card overflow-hidden">
            <h2 className="border-b border-steel-200 px-5 py-4 font-semibold text-navy-900">
              Login history ({logins.length})
            </h2>
            {logins.length === 0 ? (
              <p className="px-5 py-10 text-center text-sm text-steel-500">
                No sign-in records.
              </p>
            ) : (
              <ul className="divide-y divide-steel-200">
                {logins.map((row) => {
                  const l = row as unknown as {
                    _id: string;
                    event: string;
                    success: boolean;
                    reason?: string;
                    ip: string;
                    userAgent: string;
                    createdAt: string;
                  };
                  return (
                    <li key={String(l._id)} className="flex items-start gap-3 px-5 py-3">
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                          l.success ? "bg-emerald-500" : "bg-red-500"
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-navy-900 capitalize">
                          {l.event}
                          {!l.success && l.reason && (
                            <span className="ml-2 text-xs font-normal text-red-600">
                              {l.reason}
                            </span>
                          )}
                        </p>
                        <p className="truncate text-xs text-steel-500">
                          IP {l.ip} · {l.userAgent}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs whitespace-nowrap text-steel-500">
                        {formatDate(l.createdAt)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg bg-steel-100 p-3 text-center">
      <dt className="text-[10px] font-semibold tracking-wide text-steel-500 uppercase">
        {label}
      </dt>
      <dd className="mt-0.5 text-xl font-bold text-navy-900">{value}</dd>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="border-b border-steel-200 pb-3 last:border-0 last:pb-0">
      <dt className="text-xs text-steel-500">{label}</dt>
      <dd className="mt-0.5 font-medium text-navy-900">{value}</dd>
    </div>
  );
}
