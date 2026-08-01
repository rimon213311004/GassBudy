"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function UserActions({
  id,
  role,
  status,
}: {
  id: string;
  role: string;
  status: string;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function patch(body: Record<string, unknown>) {
    setSaving(true);
    setMessage(null);

    const res = await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = await res.json().catch(() => ({}));

    setSaving(false);
    if (!res.ok) {
      setMessage(json.message || "Update failed");
      return;
    }
    router.refresh();
  }

  return (
    <section className="card p-6">
      <h2 className="text-xs font-bold tracking-wide text-steel-500 uppercase">
        Manage account
      </h2>

      <label className="mt-4 block">
        <span className="mb-1.5 block text-xs font-medium text-steel-500">Role</span>
        <select
          defaultValue={role}
          onChange={(e) => patch({ role: e.target.value })}
          disabled={saving}
          className="w-full rounded-lg border border-steel-200 px-3 py-2 text-sm outline-none focus:border-flame-500"
        >
          <option value="client">Client</option>
          <option value="admin">Admin</option>
        </select>
      </label>

      <button
        onClick={() =>
          patch({ status: status === "active" ? "suspended" : "active" })
        }
        disabled={saving}
        className={`mt-4 w-full rounded-lg px-4 py-2.5 text-sm font-semibold transition disabled:opacity-50 ${
          status === "active"
            ? "bg-red-50 text-red-700 hover:bg-red-100"
            : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
        }`}
      >
        {status === "active" ? "Suspend account" : "Reactivate account"}
      </button>

      {message && <p className="mt-3 text-xs text-red-600">{message}</p>}
    </section>
  );
}
