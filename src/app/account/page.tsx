import Link from "next/link";
import { redirect } from "next/navigation";
import connectDB from "@/lib/db";
import Inquiry from "@/models/Inquiry";
import User from "@/models/User";
import { getSession } from "@/lib/auth";
import LogoutButton from "@/components/admin/LogoutButton";
import { formatDate, timeAgo } from "@/lib/format";
import { serialize } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/account");

  await connectDB();

  const [doc, knocks] = await Promise.all([
    User.findById(session.sub).lean(),
    Inquiry.find({ $or: [{ user: session.sub }, { email: session.email }] })
      .sort({ createdAt: -1 })
      .limit(30)
      .lean(),
  ]);

  const user = serialize(doc) as unknown as {
    name: string;
    email: string;
    company?: string;
    phone?: string;
    lastLoginAt?: string;
    loginCount?: number;
    createdAt: string;
  } | null;

  if (!user) redirect("/login");

  return (
    <div className="min-h-screen bg-steel-100">
      <header className="bg-navy-800">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-5">
          <Link href="/" className="text-xl font-bold text-white">
            GAS<span className="text-flame-400">BUDDY</span>
          </Link>
          <div className="w-32">
            <LogoutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-5 py-10">
        <section className="card p-6 sm:p-8">
          <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-bold text-navy-900">
            Hello, {user.name.split(" ")[0]}
          </h1>
          <p className="mt-1 text-sm text-steel-500">
            Member since {formatDate(user.createdAt)} · {user.loginCount ?? 0} sign-ins ·
            last seen {timeAgo(user.lastLoginAt)}
          </p>

          <dl className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-lg bg-steel-100 p-4">
              <dt className="text-xs font-semibold text-steel-500 uppercase">Email</dt>
              <dd className="mt-1 truncate text-sm font-medium text-navy-900">
                {user.email}
              </dd>
            </div>
            <div className="rounded-lg bg-steel-100 p-4">
              <dt className="text-xs font-semibold text-steel-500 uppercase">Phone</dt>
              <dd className="mt-1 text-sm font-medium text-navy-900">
                {user.phone || "—"}
              </dd>
            </div>
            <div className="rounded-lg bg-steel-100 p-4">
              <dt className="text-xs font-semibold text-steel-500 uppercase">Company</dt>
              <dd className="mt-1 truncate text-sm font-medium text-navy-900">
                {user.company || "—"}
              </dd>
            </div>
          </dl>
        </section>

        <section className="card overflow-hidden">
          <h2 className="border-b border-steel-200 px-6 py-4 font-semibold text-navy-900">
            Your inquiries ({knocks.length})
          </h2>

          {knocks.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <p className="text-sm text-steel-500">
                You haven&apos;t sent us anything yet.
              </p>
              <Link
                href="/contact"
                className="mt-4 inline-block rounded-lg flame-gradient px-5 py-2.5 text-sm font-semibold text-white"
              >
                Send an inquiry
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-steel-200">
              {knocks.map((row) => {
                const k = row as unknown as {
                  _id: string;
                  subject?: string;
                  message: string;
                  status: string;
                  productName?: string;
                  createdAt: string;
                  replies: { body: string; authorName: string; createdAt: string }[];
                };
                return (
                  <li key={String(k._id)} className="px-6 py-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                          k.status === "replied"
                            ? "bg-emerald-50 text-emerald-700"
                            : k.status === "closed"
                              ? "bg-steel-100 text-steel-500"
                              : "bg-flame-600/10 text-flame-600"
                        }`}
                      >
                        {k.status === "new" || k.status === "read"
                          ? "awaiting reply"
                          : k.status}
                      </span>
                      <span className="ml-auto text-xs text-steel-500">
                        {formatDate(k.createdAt)}
                      </span>
                    </div>

                    {k.productName && (
                      <p className="mt-2 text-xs font-medium text-flame-600">
                        {k.productName}
                      </p>
                    )}
                    <p className="mt-1 text-sm text-navy-800">
                      {k.subject ? <strong>{k.subject} — </strong> : null}
                      {k.message}
                    </p>

                    {k.replies?.length > 0 && (
                      <div className="mt-3 rounded-lg bg-steel-100 p-4">
                        <p className="text-xs font-semibold text-navy-900">
                          Gas Buddy replied
                        </p>
                        <p className="mt-1 text-sm whitespace-pre-wrap text-navy-800">
                          {k.replies[k.replies.length - 1].body}
                        </p>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
