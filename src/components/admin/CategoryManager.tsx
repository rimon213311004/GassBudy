"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Row = {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  order: number;
  isActive: boolean;
  productCount: number;
};

export default function CategoryManager({ initial }: { initial: Row[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description, order: initial.length }),
    });
    const json = await res.json();

    setSaving(false);
    if (!res.ok) {
      setError(json.message || "Could not create category");
      return;
    }

    setName("");
    setDescription("");
    router.refresh();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <form onSubmit={create} className="card h-fit space-y-4 p-6">
        <h2 className="font-semibold text-navy-900">New category</h2>

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-navy-800">
            Name <span className="text-flame-600">*</span>
          </span>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Industrial Gas System"
            className="w-full rounded-lg border border-steel-200 px-4 py-3 text-sm outline-none focus:border-flame-500"
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-navy-800">
            Description
          </span>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full resize-y rounded-lg border border-steel-200 px-4 py-3 text-sm outline-none focus:border-flame-500"
          />
        </label>

        {error && (
          <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
        )}

        <button
          disabled={saving || !name.trim()}
          className="w-full rounded-lg flame-gradient px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
        >
          {saving ? "Creating…" : "Create category"}
        </button>
      </form>

      <div className="card overflow-hidden lg:col-span-2">
        {initial.length === 0 ? (
          <p className="px-5 py-16 text-center text-sm text-steel-500">
            No categories yet — create your first one on the left.
          </p>
        ) : (
          <ul className="divide-y divide-steel-200">
            {initial.map((c) => (
              <li key={c._id} className="flex items-center gap-4 px-5 py-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-steel-100 text-xs font-bold text-steel-500">
                  {c.order}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-navy-900">{c.name}</p>
                  <p className="truncate text-xs text-steel-500">/{c.slug}</p>
                </div>
                <Link
                  href={`/admin/products?category=${c.slug}`}
                  className="shrink-0 text-xs font-semibold text-flame-600 hover:underline"
                >
                  {c.productCount} product{c.productCount === 1 ? "" : "s"}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
