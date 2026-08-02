"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Row = {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  order: number;
  isActive: boolean;
  productCount: number;
  image?: { url?: string; publicId?: string } | null;
};

export default function CategoryManager({ initial }: { initial: Row[] }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState<{ url: string; publicId: string } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    setError(null);

    const form = new FormData();
    form.append("folder", "categories");
    form.append("file", files[0]);

    const res = await fetch("/api/upload", { method: "POST", body: form });
    const json = await res.json();

    setUploading(false);
    if (fileRef.current) fileRef.current.value = "";

    if (!res.ok) {
      setError(json.message || "Upload failed");
      return;
    }
    setImage(json.data.images[0]);
  }

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description, image, order: initial.length }),
    });
    const json = await res.json();

    setSaving(false);
    if (!res.ok) {
      setError(json.message || "Could not create category");
      return;
    }

    setName("");
    setDescription("");
    setImage(null);
    router.refresh();
  }

  async function remove(row: Row) {
    if (!confirm(`Delete category "${row.name}"? This cannot be undone.`)) return;

    setBusyId(row._id);
    setError(null);

    const res = await fetch(`/api/categories/${row._id}`, { method: "DELETE" });
    const json = await res.json().catch(() => ({}));

    setBusyId(null);
    if (!res.ok) {
      setError(json.message || "Could not delete category");
      return;
    }
    router.refresh();
  }

  async function toggleActive(row: Row) {
    setBusyId(row._id);
    await fetch(`/api/categories/${row._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !row.isActive }),
    });
    setBusyId(null);
    router.refresh();
  }

  const field =
    "w-full rounded-lg border border-steel-200 px-4 py-3 text-sm outline-none focus:border-flame-500";

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Create */}
      <form onSubmit={create} className="card h-fit space-y-4 p-5 sm:p-6">
        <h2 className="font-semibold text-navy-900">New category</h2>

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-navy-800">
            Name <span className="text-flame-600">*</span>
          </span>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. INDUSTRIAL SOLUTION"
            className={field}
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
            placeholder="Short summary shown on the category page."
            className={`${field} resize-y`}
          />
        </label>

        {/* Image upload */}
        <div>
          <span className="mb-1.5 block text-sm font-medium text-navy-800">Image</span>

          {image ? (
            <div className="relative h-36 overflow-hidden rounded-lg border border-steel-200 bg-steel-100">
              <Image src={image.url} alt="" fill sizes="320px" className="object-cover" />
              <button
                type="button"
                onClick={() => {
                  fetch(`/api/upload?publicId=${encodeURIComponent(image.publicId)}`, {
                    method: "DELETE",
                  }).catch(() => {});
                  setImage(null);
                }}
                className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-xs text-white"
                aria-label="Remove image"
              >
                ✕
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="flex h-36 w-full flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-steel-200 text-xs font-medium text-steel-500 transition hover:border-flame-500 hover:text-flame-600 disabled:opacity-50"
            >
              {uploading ? (
                "Uploading…"
              ) : (
                <>
                  <span className="text-2xl leading-none">+</span>
                  <span>Upload image</span>
                </>
              )}
            </button>
          )}

          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => upload(e.target.files)}
          />
          <p className="mt-1.5 text-xs text-steel-500">
            JPG, PNG, WebP or AVIF · max 8 MB. Stored on Cloudinary.
          </p>
        </div>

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

      {/* List */}
      <div className="card overflow-hidden lg:col-span-2">
        {initial.length === 0 ? (
          <p className="px-5 py-16 text-center text-sm text-steel-500">
            No categories yet — create your first one on the left.
          </p>
        ) : (
          <ul className="divide-y divide-steel-200">
            {initial.map((c) => (
              <li key={c._id} className="flex flex-wrap items-center gap-4 px-4 py-4 sm:px-5">
                <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-steel-100">
                  {c.image?.url ? (
                    <Image src={c.image.url} alt="" fill sizes="48px" className="object-cover" />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center text-xs font-bold text-steel-500">
                      {c.order}
                    </span>
                  )}
                </span>

                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-navy-900">
                    {c.name}
                    {!c.isActive && (
                      <span className="ml-2 rounded bg-steel-100 px-1.5 py-0.5 text-[10px] font-bold text-steel-500 uppercase">
                        Hidden
                      </span>
                    )}
                  </p>
                  <p className="truncate text-xs text-steel-500">/{c.slug}</p>
                </div>

                <Link
                  href={`/admin/products?category=${c.slug}`}
                  className="shrink-0 text-xs font-semibold text-flame-600 hover:underline"
                >
                  {c.productCount} product{c.productCount === 1 ? "" : "s"}
                </Link>

                <div className="flex shrink-0 gap-2">
                  <button
                    onClick={() => toggleActive(c)}
                    disabled={busyId === c._id}
                    className="rounded-lg border border-steel-200 px-3 py-1.5 text-xs font-semibold text-navy-800 transition hover:bg-steel-100 disabled:opacity-50"
                  >
                    {c.isActive ? "Hide" : "Show"}
                  </button>
                  <button
                    onClick={() => remove(c)}
                    disabled={busyId === c._id}
                    className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                  >
                    {busyId === c._id ? "…" : "Delete"}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
