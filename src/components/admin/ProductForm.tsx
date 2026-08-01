"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ImageUploader, { type UploadedImage } from "./ImageUploader";
import { Field, TextArea } from "@/components/ui/Field";

export type ProductFormValues = {
  _id?: string;
  name: string;
  category: string;
  brand: string;
  model: string;
  origin: string;
  shortDescription: string;
  description: string;
  features: string[];
  specs: { label: string; value: string }[];
  images: UploadedImage[];
  isActive: boolean;
  isFeatured: boolean;
  priceOnRequest: boolean;
  price: number | null;
};

const EMPTY: ProductFormValues = {
  name: "",
  category: "",
  brand: "",
  model: "",
  origin: "",
  shortDescription: "",
  description: "",
  features: [],
  specs: [],
  images: [],
  isActive: true,
  isFeatured: false,
  priceOnRequest: true,
  price: null,
};

export default function ProductForm({
  categories,
  initial,
}: {
  categories: { _id: string; name: string }[];
  initial?: Partial<ProductFormValues>;
}) {
  const router = useRouter();
  const [values, setValues] = useState<ProductFormValues>({ ...EMPTY, ...initial });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEdit = Boolean(values._id);

  function set<K extends keyof ProductFormValues>(key: K, val: ProductFormValues[K]) {
    setValues((v) => ({ ...v, [key]: val }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const res = await fetch(
      isEdit ? `/api/products/${values._id}` : "/api/products",
      {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          // Drop empty spec rows so they don't fail schema validation.
          specs: values.specs.filter((s) => s.label.trim() && s.value.trim()),
          features: values.features.filter((f) => f.trim()),
        }),
      }
    );
    const json = await res.json();

    setSaving(false);
    if (!res.ok) {
      setError(json.message || "Could not save product");
      return;
    }

    router.push("/admin/products");
    router.refresh();
  }

  async function onDelete() {
    if (!confirm(`Delete "${values.name}"? This also removes its Cloudinary images.`)) {
      return;
    }
    setSaving(true);
    await fetch(`/api/products/${values._id}`, { method: "DELETE" });
    router.push("/admin/products");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <section className="card space-y-4 p-6">
          <h2 className="font-semibold text-navy-900">Basics</h2>

          <Field
            label="Product name"
            required
            value={values.name}
            onChange={(e) => set("name", e.target.value)}
            placeholder="e.g. REGO LPG Pressure Regulator"
          />

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-navy-800">
              Category <span className="text-flame-600">*</span>
            </span>
            <select
              required
              value={values.category}
              onChange={(e) => set("category", e.target.value)}
              className="w-full rounded-lg border border-steel-200 bg-white px-4 py-3 text-sm outline-none focus:border-flame-500"
            >
              <option value="">Select a category…</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Brand" value={values.brand} onChange={(e) => set("brand", e.target.value)} placeholder="REGO" />
            <Field label="Model" value={values.model} onChange={(e) => set("model", e.target.value)} placeholder="LV4403TR" />
            <Field label="Origin" value={values.origin} onChange={(e) => set("origin", e.target.value)} placeholder="USA" />
          </div>

          <TextArea
            label="Short description"
            rows={2}
            value={values.shortDescription}
            onChange={(e) => set("shortDescription", e.target.value)}
            placeholder="One line shown on product cards."
          />

          <TextArea
            label="Full description"
            rows={7}
            value={values.description}
            onChange={(e) => set("description", e.target.value)}
          />
        </section>

        <section className="card p-6">
          <h2 className="font-semibold text-navy-900">Images</h2>
          <p className="mt-1 mb-4 text-xs text-steel-500">
            The first image is used as the product thumbnail.
          </p>
          <ImageUploader
            value={values.images}
            onChange={(images) => set("images", images)}
            folder="products"
          />
        </section>

        <section className="card p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-navy-900">Specifications</h2>
            <button
              type="button"
              onClick={() => set("specs", [...values.specs, { label: "", value: "" }])}
              className="text-xs font-semibold text-flame-600 hover:underline"
            >
              + Add row
            </button>
          </div>

          {values.specs.length === 0 ? (
            <p className="mt-4 text-sm text-steel-500">No specifications added.</p>
          ) : (
            <ul className="mt-4 space-y-2">
              {values.specs.map((spec, i) => (
                <li key={i} className="flex gap-2">
                  <input
                    value={spec.label}
                    onChange={(e) => {
                      const next = [...values.specs];
                      next[i] = { ...next[i], label: e.target.value };
                      set("specs", next);
                    }}
                    placeholder="Working pressure"
                    className="w-1/3 rounded-lg border border-steel-200 px-3 py-2 text-sm outline-none focus:border-flame-500"
                  />
                  <input
                    value={spec.value}
                    onChange={(e) => {
                      const next = [...values.specs];
                      next[i] = { ...next[i], value: e.target.value };
                      set("specs", next);
                    }}
                    placeholder="0.5 – 17 bar"
                    className="flex-1 rounded-lg border border-steel-200 px-3 py-2 text-sm outline-none focus:border-flame-500"
                  />
                  <button
                    type="button"
                    onClick={() => set("specs", values.specs.filter((_, j) => j !== i))}
                    className="px-2 text-steel-500 hover:text-red-600"
                    aria-label="Remove specification"
                  >
                    ✕
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <aside className="space-y-6">
        <section className="card space-y-4 p-6">
          <h2 className="font-semibold text-navy-900">Publish</h2>

          <Toggle
            label="Live on site"
            checked={values.isActive}
            onChange={(v) => set("isActive", v)}
          />
          <Toggle
            label="Feature on homepage"
            checked={values.isFeatured}
            onChange={(v) => set("isFeatured", v)}
          />
          <Toggle
            label="Price on request"
            checked={values.priceOnRequest}
            onChange={(v) => set("priceOnRequest", v)}
          />

          {!values.priceOnRequest && (
            <Field
              label="Price (BDT)"
              type="number"
              value={values.price ?? ""}
              onChange={(e) =>
                set("price", e.target.value === "" ? null : Number(e.target.value))
              }
            />
          )}

          {error && (
            <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-lg flame-gradient px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
          >
            {saving ? "Saving…" : isEdit ? "Save changes" : "Create product"}
          </button>

          {isEdit && (
            <button
              type="button"
              onClick={onDelete}
              disabled={saving}
              className="w-full rounded-lg bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-60"
            >
              Delete product
            </button>
          )}
        </section>
      </aside>
    </form>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3">
      <span className="text-sm font-medium text-navy-800">{label}</span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 accent-[var(--color-flame-500)]"
      />
    </label>
  );
}
