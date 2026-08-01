"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SectionHeading } from "@/components/ui/Section";

const FAQS = [
  {
    q: "What services does GasBuddyBD provide?",
    a: "Full LPG and SNG solutions — system design, installation, commissioning, maintenance and safety inspection, plus gas consultancy across Bangladesh.",
  },
  {
    q: "Do you provide industrial LPG gas system design and installation?",
    a: "Yes. This includes load calculation, tank and vaporizer selection, piping layout, AutoCAD drawings and safety-compliant installation.",
  },
  {
    q: "Do you offer residential LPG gas systems?",
    a: "Yes — reticulation systems for houses and apartment buildings, meeting both national and international safety standards.",
  },
  {
    q: "Is a site survey required before gas installation?",
    a: "Yes. A detailed survey is required for proper design, safety compliance and accurate load assessment.",
  },
  {
    q: "Do you provide gas system maintenance and safety inspection?",
    a: "Yes — regular maintenance, leak testing, pressure testing and complete safety inspection for both industrial and residential systems.",
  },
];

export default function ContactFaq() {
  const [open, setOpen] = useState<number | null>(0);
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSending(true);
    setResult(null);

    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: `${form.get("firstName")} ${form.get("lastName")}`.trim(),
        email: form.get("email"),
        phone: form.get("phone"),
        message: form.get("message"),
        source: "contact",
      }),
    });
    const json = await res.json().catch(() => ({}));

    setSending(false);
    if (!res.ok) {
      setResult({ ok: false, text: json.message || "Could not send your message." });
      return;
    }

    setResult({ ok: true, text: "Thank you — our team will assist you within 24 hours." });
    e.currentTarget.reset();
  }

  const input =
    "w-full rounded-lg border border-steel-200 bg-white px-4 py-3 text-sm text-navy-900 outline-none transition placeholder:text-steel-500/60 focus:border-flame-500 focus:ring-2 focus:ring-flame-500/20";

  return (
    <section id="contact" className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-[1300px] px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          {/* Contact form */}
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="font-[family-name:var(--font-playfair)] text-3xl font-bold text-navy-900">
              Contact Form
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-steel-500">
              For business inquiry fill our contact form. Our team will assist you
              within 24 hours.
            </p>

            <form onSubmit={onSubmit} className="mt-7 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <input name="firstName" required placeholder="First Name" className={input} />
                <input name="lastName" placeholder="Last Name" className={input} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <input name="email" type="email" required placeholder="Email" className={input} />
                <input name="phone" type="tel" placeholder="Number" className={input} />
              </div>
              <textarea name="message" required rows={5} placeholder="Message" className={`${input} resize-y`} />

              {result && (
                <p
                  className={`rounded-lg px-4 py-3 text-sm ${
                    result.ok
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-red-50 text-red-700"
                  }`}
                >
                  {result.text}
                </p>
              )}

              <button
                type="submit"
                disabled={sending}
                className="rounded-lg bg-flame-500 px-8 py-3 text-sm font-semibold text-white transition hover:bg-flame-600 disabled:opacity-60"
              >
                {sending ? "Sending…" : "Submit"}
              </button>
            </form>
          </motion.div>

          {/* FAQ accordion */}
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6, delay: 0.12 }}
          >
            <p className="text-sm font-semibold text-flame-600">General</p>
            <h2 className="font-[family-name:var(--font-playfair)] text-3xl font-bold text-navy-900">
              Questions
            </h2>

            <div className="mt-7 divide-y divide-steel-200 border-t border-steel-200">
              {FAQS.map((faq, i) => {
                const isOpen = open === i;
                return (
                  <div key={faq.q}>
                    <button
                      onClick={() => setOpen(isOpen ? null : i)}
                      className="flex w-full items-start gap-3 py-4 text-left"
                      aria-expanded={isOpen}
                    >
                      <span
                        className={`mt-0.5 shrink-0 text-lg leading-none font-light transition-transform duration-200 ${
                          isOpen ? "rotate-45 text-flame-600" : "text-steel-500"
                        }`}
                      >
                        +
                      </span>
                      <span
                        className={`text-sm font-semibold transition-colors ${
                          isOpen ? "text-flame-600" : "text-navy-900"
                        }`}
                      >
                        {faq.q}
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <p className="pb-5 pl-7 text-sm leading-relaxed text-steel-500">
                            {faq.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
