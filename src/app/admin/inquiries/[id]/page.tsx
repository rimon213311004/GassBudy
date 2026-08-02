import Link from "next/link";
import { notFound } from "next/navigation";
import connectDB from "@/lib/db";
import Inquiry from "@/models/Inquiry";
import InquiryActions from "@/components/admin/InquiryActions";
import { formatDate } from "@/lib/format";
import { serialize } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function InquiryDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await connectDB();

  const doc = await Inquiry.findById(id)
    .populate("user", "name email phone company lastLoginAt loginCount inquiryCount createdAt")
    .populate("product", "name slug")
    .lean();

  if (!doc) notFound();

  // Opening the knock marks it read and clears it from the notification tray.
  if ((doc as { status?: string }).status === "new") {
    await Inquiry.findByIdAndUpdate(id, {
      status: "read",
      readAt: new Date(),
      notified: true,
    });
  } else {
    await Inquiry.findByIdAndUpdate(id, { notified: true });
  }

  const k = serialize(doc) as unknown as {
    _id: string;
    name: string;
    email: string;
    phone?: string;
    company?: string;
    subject?: string;
    message: string;
    status: string;
    priority: string;
    source: string;
    productName?: string;
    pageUrl?: string;
    ip?: string;
    userAgent?: string;
    createdAt: string;
    replies: { _id: string; body: string; authorName: string; createdAt: string }[];
    user: {
      _id: string;
      name: string;
      email: string;
      phone?: string;
      company?: string;
      lastLoginAt?: string;
      loginCount?: number;
      inquiryCount?: number;
      createdAt?: string;
    } | null;
  };

  return (
    <div className="space-y-6">
      <Link href="/admin/inquiries" className="text-sm font-semibold text-flame-600 hover:underline">
        ← Back to all knocks
      </Link>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="card p-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-steel-100 px-2 py-0.5 text-[10px] font-bold text-steel-500 uppercase">
                {k.source}
              </span>
              <span className="text-xs text-steel-500">{formatDate(k.createdAt)}</span>
            </div>

            <h1 className="mt-3 font-[family-name:var(--font-playfair)] text-2xl font-bold text-navy-900">
              {k.subject || `Inquiry from ${k.name}`}
            </h1>

            {k.productName && (
              <p className="mt-2 text-sm font-medium text-flame-600">
                Regarding: {k.productName}
              </p>
            )}

            <p className="mt-4 leading-relaxed whitespace-pre-wrap text-navy-800">
              {k.message}
            </p>
          </section>

          {k.replies?.length > 0 && (
            <section className="card p-6">
              <h2 className="font-semibold text-navy-900">Replies</h2>
              <ul className="mt-4 space-y-4">
                {k.replies.map((r) => (
                  <li key={r._id} className="rounded-lg bg-steel-100 p-4">
                    <p className="text-xs font-semibold text-navy-900">
                      {r.authorName}
                      <span className="ml-2 font-normal text-steel-500">
                        {formatDate(r.createdAt)}
                      </span>
                    </p>
                    <p className="mt-2 text-sm whitespace-pre-wrap text-navy-800">{r.body}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <InquiryActions
            id={k._id}
            status={k.status}
            priority={k.priority}
            isQuote={k.source === "product" || k.source === "quote"}
          />
        </div>

        <aside className="space-y-6">
          <section className="card p-6">
            <h2 className="text-xs font-bold tracking-wide text-steel-500 uppercase">
              Who knocked
            </h2>
            <dl className="mt-4 space-y-3 text-sm">
              <Row label="Name" value={k.name} />
              <Row label="Email" value={<a href={`mailto:${k.email}`} className="text-flame-600 hover:underline">{k.email}</a>} />
              {k.phone && <Row label="Phone" value={<a href={`tel:${k.phone}`} className="text-flame-600 hover:underline">{k.phone}</a>} />}
              {k.company && <Row label="Company" value={k.company} />}
            </dl>

            {k.user ? (
              <div className="mt-5 rounded-lg bg-emerald-50 p-4">
                <p className="text-xs font-bold text-emerald-700 uppercase">
                  Registered client
                </p>
                <dl className="mt-3 space-y-2 text-xs text-emerald-900">
                  <Row label="Member since" value={formatDate(k.user.createdAt)} small />
                  <Row label="Last login" value={formatDate(k.user.lastLoginAt)} small />
                  <Row label="Total logins" value={String(k.user.loginCount ?? 0)} small />
                  <Row label="Total knocks" value={String(k.user.inquiryCount ?? 0)} small />
                </dl>
                <Link
                  href={`/admin/users/${k.user._id}`}
                  className="mt-3 inline-block text-xs font-semibold text-emerald-700 hover:underline"
                >
                  View full client profile →
                </Link>
              </div>
            ) : (
              <p className="mt-5 rounded-lg bg-steel-100 p-4 text-xs text-steel-500">
                Sent by a <strong>guest</strong> — no account is linked to this inquiry.
              </p>
            )}
          </section>

          <section className="card p-6">
            <h2 className="text-xs font-bold tracking-wide text-steel-500 uppercase">
              Technical
            </h2>
            <dl className="mt-4 space-y-3 text-xs">
              <Row label="IP address" value={k.ip || "unknown"} small />
              <Row label="Page" value={k.pageUrl || "—"} small />
              <Row label="Browser" value={<span className="break-all">{k.userAgent || "unknown"}</span>} small />
            </dl>
          </section>
        </aside>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  small,
}: {
  label: string;
  value: React.ReactNode;
  small?: boolean;
}) {
  return (
    <div className={small ? "" : "border-b border-steel-200 pb-3 last:border-0 last:pb-0"}>
      <dt className="text-xs text-steel-500">{label}</dt>
      <dd className={`mt-0.5 font-medium ${small ? "" : "text-navy-900"}`}>{value}</dd>
    </div>
  );
}
