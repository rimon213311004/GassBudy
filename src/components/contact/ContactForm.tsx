"use client";

import { useState } from "react";
import { motion } from "framer-motion";

/**
 * Contact form styled as an engineering work order — dark panel, monospace
 * field numbers, so it reads differently from the light homepage form.
 */
export default function ContactForm() {
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setSending(true);
    setResult(null);

    const data = new FormData(form);
    const res = await fetch("/api/inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: data.get("name"),
        email: data.get("email"),
        phone: data.get("phone"),
        subject: data.get("subject"),
        message: data.get("message"),
        source: "contact",
      }),
    });
    const json = await res.json().catch(() => ({}));

    setSending(false);
    if (!res.ok) {
      setResult({ ok: false, text: json.message || "Could not send your message." });
      return;
    }

    setResult({
      ok: true,
      text: "Received — our engineers will get back to you within 24 hours.",
    });
    form.reset();
  }

  const field =
    "w-full rounded-lg border border-white/12 bg-white/5 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-flame-500 focus:bg-white/10";

  return (
    <motion.form
      onSubmit={onSubmit}
      // Mount animation, not whileInView — the panel is taller than the
      // viewport, so an intersection trigger can leave it stuck at opacity 0.
      initial={{ opacity: 0, y: 26 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="relative overflow-hidden rounded-2xl border border-white/10 bg-navy-900 p-7 sm:p-10"
    >
      <div aria-hidden className="absolute -top-24 -right-16 h-64 w-64 rounded-full bg-flame-500/20 blur-[90px]" />

      <div className="relative">
        <p className="font-mono text-[11px] tracking-[0.2em] text-flame-400 uppercase">
          / Enquiry form
        </p>
        <h2 className="mt-2 font-[family-name:var(--font-playfair)] text-3xl font-bold text-white">
          Drop Us A Line
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-white/55">
          Have questions? Drop us a line today for expert consultations, quick
          support, and tailored solutions for your next project.
        </p>

        <div className="mt-8 space-y-5">
          <Labelled n="01" label="Full Name" required>
            <input name="name" required placeholder="Md. Rahim Uddin" className={field} />
          </Labelled>

          <div className="grid gap-5 sm:grid-cols-2">
            <Labelled n="02" label="Email address" required>
              <input name="email" type="email" required placeholder="you@company.com" className={field} />
            </Labelled>
            <Labelled n="03" label="Phone Number" required>
              <input name="phone" type="tel" required placeholder="01XXXXXXXXX" className={field} />
            </Labelled>
          </div>

          <Labelled n="04" label="Subject" required>
            <input name="subject" required placeholder="Industrial LPG system for our factory" className={field} />
          </Labelled>

          <Labelled n="05" label="Message">
            <textarea
              name="message"
              required
              rows={5}
              placeholder="Tell us your load, site location and timeline…"
              className={`${field} resize-y`}
            />
          </Labelled>
        </div>

        {result && (
          <p
            className={`mt-6 rounded-lg px-4 py-3.5 text-sm ${
              result.ok
                ? "bg-emerald-400/10 text-emerald-300"
                : "bg-red-400/10 text-red-300"
            }`}
          >
            {result.text}
          </p>
        )}

        <button
          type="submit"
          disabled={sending}
          className="mt-7 w-full rounded-full bg-gradient-to-r from-flame-600 to-flame-400 px-8 py-4 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60 sm:w-auto sm:px-12"
        >
          {sending ? "Sending…" : "Send Message"}
        </button>
      </div>
    </motion.form>
  );
}

function Labelled({
  n,
  label,
  required,
  children,
}: {
  n: string;
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 flex items-center gap-2.5">
        <span className="font-mono text-[10px] text-flame-400/70">{n}</span>
        <span className="text-xs font-semibold tracking-wide text-white/70 uppercase">
          {label}
          {required && <span className="text-flame-400"> *</span>}
        </span>
      </span>
      {children}
    </label>
  );
}
