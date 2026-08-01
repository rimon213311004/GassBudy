import Link from "next/link";

type Props = {
  label: string;
  value: number | string;
  sub?: string;
  href?: string;
  accent?: "flame" | "navy" | "green" | "red";
};

const ACCENTS = {
  flame: "text-flame-600",
  navy: "text-navy-800",
  green: "text-emerald-600",
  red: "text-red-600",
} as const;

export default function StatCard({ label, value, sub, href, accent = "navy" }: Props) {
  const body = (
    <div className="card h-full p-5 transition hover:shadow-md">
      <p className="text-xs font-semibold tracking-wide text-steel-500 uppercase">
        {label}
      </p>
      <p className={`mt-2 text-3xl font-bold ${ACCENTS[accent]}`}>{value}</p>
      {sub && <p className="mt-1 text-xs text-steel-500">{sub}</p>}
    </div>
  );

  return href ? <Link href={href}>{body}</Link> : body;
}
