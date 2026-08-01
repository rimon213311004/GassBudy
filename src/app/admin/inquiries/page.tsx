import Link from "next/link";
import connectDB from "@/lib/db";
import Inquiry from "@/models/Inquiry";
import { timeAgo } from "@/lib/format";

export const dynamic = "force-dynamic";

const STATUSES = ["all", "new", "read", "replied", "closed", "spam"] as const;

const STATUS_STYLES: Record<string, string> = {
  new: "bg-flame-600/10 text-flame-600",
  read: "bg-blue-50 text-blue-700",
  replied: "bg-emerald-50 text-emerald-700",
  closed: "bg-steel-100 text-steel-500",
  spam: "bg-red-50 text-red-700",
};

export default async function InquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const { status, q } = await searchParams;
  await connectDB();

  const filter: Record<string, unknown> = {};
  if (status && status !== "all") filter.status = status;
  if (q) {
    filter.$or = [
      { name: { $regex: q, $options: "i" } },
      { email: { $regex: q, $options: "i" } },
      { company: { $regex: q, $options: "i" } },
      { message: { $regex: q, $options: "i" } },
    ];
  }

  const [inquiries, counts] = await Promise.all([
    Inquiry.find(filter)
      .populate("user", "name email company")
      .sort({ createdAt: -1 })
      .limit(100)
      .lean(),
    Inquiry.aggregate([{ $group: { _id: "$status", n: { $sum: 1 } } }]),
  ]);

  const countMap = new Map(counts.map((c) => [c._id as string, c.n as number]));
  const total = counts.reduce((sum, c) => sum + (c.n as number), 0);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-bold text-navy-900">
          Client Knocks
        </h1>
        <p className="mt-1 text-sm text-steel-500">
          Every inquiry that came through the site — contact form, product quotes and service requests.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        {STATUSES.map((s) => {
          const active = (status || "all") === s;
          const n = s === "all" ? total : (countMap.get(s) ?? 0);
          return (
            <Link
              key={s}
              href={s === "all" ? "/admin/inquiries" : `/admin/inquiries?status=${s}`}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                active
                  ? "bg-navy-800 text-white"
                  : "bg-white text-steel-500 hover:bg-steel-200/60"
              }`}
            >
              {s} <span className="opacity-60">({n})</span>
            </Link>
          );
        })}
      </div>

      <form className="flex gap-2" action="/admin/inquiries">
        {status && status !== "all" && <input type="hidden" name="status" value={status} />}
        <input
          name="q"
          defaultValue={q ?? ""}
          placeholder="Search name, email, company or message…"
          className="w-full max-w-md rounded-lg border border-steel-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-flame-500"
        />
        <button className="rounded-lg bg-navy-800 px-5 py-2.5 text-sm font-semibold text-white">
          Search
        </button>
      </form>

      <div className="card overflow-hidden">
        {inquiries.length === 0 ? (
          <p className="px-5 py-16 text-center text-sm text-steel-500">
            No inquiries match this filter.
          </p>
        ) : (
          <ul className="divide-y divide-steel-200">
            {inquiries.map((row) => {
              const k = row as unknown as {
                _id: string;
                name: string;
                email: string;
                phone?: string;
                company?: string;
                subject?: string;
                message: string;
                status: string;
                source: string;
                productName?: string;
                createdAt: string;
                user: { _id: string } | null;
              };
              return (
                <li key={String(k._id)}>
                  <Link
                    href={`/admin/inquiries/${k._id}`}
                    className="block px-5 py-4 transition hover:bg-steel-100/60"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                          STATUS_STYLES[k.status] ?? "bg-steel-100 text-steel-500"
                        }`}
                      >
                        {k.status}
                      </span>
                      <span className="rounded bg-steel-100 px-2 py-0.5 text-[10px] font-semibold text-steel-500 uppercase">
                        {k.source}
                      </span>
                      <p className="text-sm font-semibold text-navy-900">{k.name}</p>
                      {k.user ? (
                        <span className="text-[10px] font-semibold text-emerald-700">
                          ● registered client
                        </span>
                      ) : (
                        <span className="text-[10px] font-semibold text-steel-500">
                          ○ guest
                        </span>
                      )}
                      <span className="ml-auto text-xs text-steel-500">
                        {timeAgo(k.createdAt)}
                      </span>
                    </div>

                    <p className="mt-1.5 text-xs text-steel-500">
                      {k.email}
                      {k.phone ? ` · ${k.phone}` : ""}
                      {k.company ? ` · ${k.company}` : ""}
                    </p>

                    {k.productName && (
                      <p className="mt-1 text-xs font-medium text-flame-600">
                        Product: {k.productName}
                      </p>
                    )}

                    <p className="mt-1.5 line-clamp-2 text-sm text-navy-800/80">
                      {k.subject ? <strong>{k.subject} — </strong> : null}
                      {k.message}
                    </p>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
