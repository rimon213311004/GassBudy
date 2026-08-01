import Link from "next/link";
import type { Metadata } from "next";
import { getSession } from "@/lib/auth";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/home/Footer";
import ContactForm from "@/components/contact/ContactForm";

export const metadata: Metadata = {
  title: "Reach to US",
  description:
    "Contact Gas Buddy BD — House 17, Road 14, Block L, Aftabnagar, Dhaka-1212. Call 01760 651234 or email gasbuddybd@gmail.com for LPG and SNG gas system consultations.",
};

const CHANNELS = [
  {
    n: "01",
    title: "Our Address",
    lines: ["House: 17, Road: 14, Block: L", "Aftabnagar, Dhaka-1212"],
    icon: (
      <>
        <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" strokeLinejoin="round" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
  },
  {
    n: "02",
    title: "Our Number",
    lines: ["+880 1760 651234", "+1 (000) 000-111-0011"],
    hrefs: ["tel:+8801760651234", "tel:+10000001110011"],
    icon: (
      <path
        d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
  },
  {
    n: "03",
    title: "Our Email",
    lines: ["gasbuddybd@gmail.com", "contact@gasbuddybd.com"],
    hrefs: ["mailto:gasbuddybd@gmail.com", "mailto:contact@gasbuddybd.com"],
    icon: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
];

const HOURS = [
  { day: "Saturday – Wednesday", time: "9:00 am – 5:00 pm", open: true },
  { day: "Thursday", time: "3:00 pm – 5:00 pm", open: true },
  { day: "Friday", time: "Closed", open: false },
];

export default async function ContactPage() {
  const session = await getSession();

  return (
    <>
      <Navbar session={session} />

      <main className="bg-white text-navy-900">
        {/* Banner */}
        <section className="relative overflow-hidden bg-navy-900 py-16 sm:py-20">
          <div
            aria-hidden
            className="absolute inset-0 opacity-[0.12]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)",
              backgroundSize: "52px 52px",
            }}
          />
          <div aria-hidden className="absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-flame-500/20 blur-[100px]" />

          {/* Pipeline motif */}
          <svg aria-hidden viewBox="0 0 1440 80" className="absolute inset-x-0 bottom-0 h-16 w-full opacity-30">
            <path d="M0 56h380l30-30h300l30 30h380l30-30h290" fill="none" stroke="rgba(255,255,255,.2)" strokeWidth="2" />
            <path d="M0 56h380l30-30h300l30 30h380l30-30h290" fill="none" stroke="var(--color-flame-500)" strokeWidth="2.5" strokeDasharray="80 1400" strokeLinecap="round">
              <animate attributeName="stroke-dashoffset" from="1480" to="0" dur="6s" repeatCount="indefinite" />
            </path>
          </svg>

          <div className="relative mx-auto max-w-[1400px] px-5 text-center sm:px-8">
            <h1 className="font-[family-name:var(--font-playfair)] text-4xl font-bold text-white sm:text-5xl">
              Reach to US
            </h1>
            <nav aria-label="Breadcrumb" className="mt-5 flex items-center justify-center gap-2 text-xs text-white/50">
              <Link href="/" className="transition hover:text-flame-400">Home</Link>
              <span aria-hidden>›</span>
              <span className="text-flame-400">We&apos;re here as follows</span>
            </nav>
          </div>
        </section>

        {/* Channel cards */}
        <section className="mx-auto -mt-10 max-w-[1300px] px-5 sm:px-8">
          <div className="grid gap-5 md:grid-cols-3">
            {CHANNELS.map((c) => (
              <div
                key={c.title}
                className="group relative overflow-hidden rounded-2xl border border-steel-200 bg-white p-7 shadow-lg transition hover:-translate-y-1 hover:shadow-2xl"
              >
                <span className="absolute top-5 right-6 font-mono text-3xl font-bold text-steel-100 transition group-hover:text-flame-500/20">
                  {c.n}
                </span>

                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-flame-500/10">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} className="h-6 w-6 text-flame-600">
                    {c.icon}
                  </svg>
                </span>

                <h2 className="mt-5 text-lg font-bold text-navy-900">{c.title}</h2>
                <ul className="mt-2.5 space-y-1">
                  {c.lines.map((line, i) => (
                    <li key={line} className="text-sm text-steel-500">
                      {c.hrefs?.[i] ? (
                        <a href={c.hrefs[i]} className="transition hover:text-flame-600">
                          {line}
                        </a>
                      ) : (
                        line
                      )}
                    </li>
                  ))}
                </ul>

                <span className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-flame-600 to-flame-400 transition-transform duration-300 group-hover:scale-x-100" />
              </div>
            ))}
          </div>
        </section>

        {/* Form + hours */}
        <section className="mx-auto max-w-[1300px] px-5 py-16 sm:px-8 sm:py-20">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <ContactForm />

            <div className="space-y-6">
              {/* Office hours */}
              <div className="rounded-2xl border border-steel-200 bg-steel-100 p-7">
                <p className="font-mono text-[11px] tracking-[0.2em] text-flame-600 uppercase">
                  / Office hours
                </p>
                <h2 className="mt-2 text-xl font-bold text-navy-900">
                  When we&apos;re on site
                </h2>

                <dl className="mt-5 divide-y divide-steel-200">
                  {HOURS.map((h) => (
                    <div key={h.day} className="flex items-center justify-between gap-4 py-3">
                      <dt className="text-sm text-steel-500">{h.day}</dt>
                      <dd className={`text-sm font-semibold ${h.open ? "text-navy-900" : "text-red-600"}`}>
                        {h.time}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Emergency callout */}
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-flame-600 to-flame-400 p-7 text-white">
                <div aria-hidden className="absolute -right-10 -bottom-10 h-40 w-40 rounded-full bg-white/10" />
                <div className="relative">
                  <p className="font-mono text-[11px] tracking-[0.2em] uppercase opacity-80">
                    / Urgent
                  </p>
                  <h2 className="mt-2 text-xl font-bold">Gas leak or emergency?</h2>
                  <p className="mt-2 text-sm leading-relaxed text-white/85">
                    Shut off the supply at the source, ventilate the area, and call us
                    immediately. Do not operate electrical switches.
                  </p>
                  <a
                    href="tel:+8801760651234"
                    className="mt-5 inline-block rounded-full bg-white px-7 py-3 text-sm font-bold text-flame-600 transition hover:bg-steel-100"
                  >
                    Call 01760 651234
                  </a>
                </div>
              </div>

              {/* Map */}
              <div className="overflow-hidden rounded-2xl border border-steel-200">
                <iframe
                  title="Gas Buddy BD office location, Aftabnagar, Dhaka"
                  src="https://www.google.com/maps?q=Aftabnagar,Dhaka-1212,Bangladesh&output=embed"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-64 w-full border-0"
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
