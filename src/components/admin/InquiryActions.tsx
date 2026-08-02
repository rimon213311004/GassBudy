"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const STATUSES = ["new", "read", "replied", "approved", "rejected", "closed", "spam"];
const PRIORITIES = ["low", "normal", "high"];

export default function InquiryActions({
  id,
  status,
  priority,
  isQuote = false,
}: {
  id: string;
  status: string;
  priority: string;
  /** Quote requests get the approve/reject decision buttons. */
  isQuote?: boolean;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [reply, setReply] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  async function patch(body: Record<string, unknown>) {
    setSaving(true);
    setMessage(null);

    const res = await fetch(`/api/inquiries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    setSaving(false);
    if (!res.ok) {
      const json = await res.json().catch(() => ({}));
      setMessage(json.message || "Update failed");
      return;
    }

    setReply("");
    setMessage("Saved");
    router.refresh();
  }

  return (
    <section className="card p-6">
      <h2 className="font-semibold text-navy-900">Manage</h2>

      {isQuote && (
        <div className="mt-4 rounded-lg bg-steel-100 p-4">
          <p className="text-xs font-semibold tracking-wide text-steel-500 uppercase">
            Quote decision
          </p>
          <p className="mt-1 text-sm text-navy-800">
            Current:{" "}
            <span
              className={`font-bold ${
                status === "approved"
                  ? "text-emerald-600"
                  : status === "rejected"
                    ? "text-red-600"
                    : "text-flame-600"
              }`}
            >
              {status === "approved"
                ? "Approved"
                : status === "rejected"
                  ? "Rejected"
                  : "Awaiting decision"}
            </span>
          </p>

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              onClick={() => patch({ status: "approved" })}
              disabled={saving || status === "approved"}
              className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-40"
            >
              ✓ Approve quote
            </button>
            <button
              onClick={() => patch({ status: "rejected" })}
              disabled={saving || status === "rejected"}
              className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-40"
            >
              ✕ Reject
            </button>
          </div>
        </div>
      )}

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-steel-500 uppercase">
            Status
          </span>
          <select
            defaultValue={status}
            onChange={(e) => patch({ status: e.target.value })}
            disabled={saving}
            className="w-full rounded-lg border border-steel-200 px-3 py-2 text-sm capitalize outline-none focus:border-flame-500"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s} className="capitalize">
                {s}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-steel-500 uppercase">
            Priority
          </span>
          <select
            defaultValue={priority}
            onChange={(e) => patch({ priority: e.target.value })}
            disabled={saving}
            className="w-full rounded-lg border border-steel-200 px-3 py-2 text-sm capitalize outline-none focus:border-flame-500"
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p} className="capitalize">
                {p}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="mt-5 block">
        <span className="mb-1.5 block text-xs font-semibold text-steel-500 uppercase">
          Internal reply note
        </span>
        <textarea
          rows={4}
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          placeholder="Record what you told the client…"
          className="w-full resize-y rounded-lg border border-steel-200 px-3 py-2 text-sm outline-none focus:border-flame-500"
        />
      </label>

      <div className="mt-3 flex items-center gap-3">
        <button
          onClick={() => patch({ reply })}
          disabled={saving || !reply.trim()}
          className="rounded-lg flame-gradient px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save reply"}
        </button>
        {message && <span className="text-xs text-steel-500">{message}</span>}
      </div>
    </section>
  );
}
