import Link from "next/link";
import Logo from "@/components/ui/Logo";

const PRODUCTS = [
  { label: "Industrial Solution", href: "/products?category=industrial-solution" },
  { label: "Auto Gas Solution", href: "/products?category=auto-gas-solution" },
  { label: "Household LPG Solution", href: "/products?category=household-lpg-solution" },
  { label: "LPG", href: "/products?category=lpg" },
  { label: "Factory", href: "/products?category=factory" },
];

const ABOUT = [
  { label: "Message From CEO", href: "/#ceo" },
  { label: "Our Service", href: "/#services" },
  { label: "Projects", href: "/projects" },
  { label: "Our Presence", href: "/#presence" },
  { label: "Corporate Brochure", href: "/api/brochure" },
  { label: "Contact Us", href: "/contact" },
];

const HOURS = [
  ["Sat – Wed", "9am – 5pm"],
  ["Thursday", "3pm – 5pm"],
  ["Friday", "Closed"],
];

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="mt-0.5 h-4 w-4 shrink-0 text-flame-500">
      <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" strokeLinejoin="round" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="mt-0.5 h-4 w-4 shrink-0 text-flame-500">
      <path d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="mt-0.5 h-4 w-4 shrink-0 text-flame-500">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="bg-steel-500 text-white">
      <div className="mx-auto max-w-[1400px] px-5 py-14 sm:px-8 lg:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo href="/" width={170} variant="light" />
            <p className="mt-5 text-sm leading-relaxed text-white/70">
              Gas Buddy BD is a trusted provider of industrial and domestic LPG
              &amp; SNG gas systems — design, installation, maintenance and
              equipment supply. Reliable. Responsive. Right here.
            </p>
          </div>

          <div>
            <h3 className="text-base font-semibold text-white">Products &amp; Services</h3>
            <ul className="mt-5 space-y-2.5">
              {PRODUCTS.map((link) => (
                <li key={link.label} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-flame-500" />
                  <Link href={link.href} className="text-sm text-white/70 transition hover:text-flame-400">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-base font-semibold text-white">About Gas Buddy</h3>
            <ul className="mt-5 space-y-2.5">
              {ABOUT.map((link) => (
                <li key={link.label} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-flame-500" />
                  <Link href={link.href} className="text-sm text-white/70 transition hover:text-flame-400">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-base font-semibold text-white">Get in touch</h3>
            <ul className="mt-5 space-y-3.5 text-sm text-white/70">
              <li className="flex gap-2.5">
                <PinIcon />
                <span>
                  House: 17, Road: 14, Block: L
                  <br />
                  Aftabnagar, Dhaka-1212
                </span>
              </li>
              <li className="flex gap-2.5">
                <PhoneIcon />
                <a href="tel:+8801760651234" className="transition hover:text-flame-400">
                  01760 651234
                </a>
              </li>
              <li className="flex gap-2.5">
                <MailIcon />
                <a href="mailto:gasbuddybd@gmail.com" className="transition hover:text-flame-400">
                  gasbuddybd@gmail.com
                </a>
              </li>
            </ul>

            <dl className="mt-6 space-y-1.5 text-sm">
              {HOURS.map(([day, time]) => (
                <div key={day} className="flex justify-between gap-4 text-white/70">
                  <dt>{day}</dt>
                  <dd className="font-medium text-white/90">{time}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      <div className="bg-navy-900">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <p className="text-xs text-white/50">
            All Rights Reserved © {new Date().getFullYear()} Gas Buddy BD
          </p>
          <div className="flex gap-2">
            {[
              { label: "Facebook", href: "https://facebook.com", d: "M13 22v-9h3l.5-4H13V6.5c0-1.1.3-1.8 1.9-1.8H17V1.1C16.6 1.1 15.4 1 14 1c-2.9 0-4.9 1.8-4.9 5.1V9H6v4h3.1v9z" },
              { label: "YouTube", href: "https://youtube.com", d: "M23 12s0-3.4-.4-5c-.2-.9-.9-1.6-1.8-1.8C19.2 4.8 12 4.8 12 4.8s-7.2 0-8.8.4c-.9.2-1.6.9-1.8 1.8C1 8.6 1 12 1 12s0 3.4.4 5c.2.9.9 1.6 1.8 1.8 1.6.4 8.8.4 8.8.4s7.2 0 8.8-.4c.9-.2 1.6-.9 1.8-1.8.4-1.6.4-5 .4-5zM9.8 15.3V8.7l6 3.3z" },
              { label: "LinkedIn", href: "https://linkedin.com", d: "M6.9 21H3V8.5h3.9zM4.9 6.8A2.3 2.3 0 1 1 5 2.2a2.3 2.3 0 0 1 0 4.6zM21 21h-3.9v-6.1c0-1.5 0-3.3-2-3.3s-2.3 1.6-2.3 3.2V21H8.9V8.5h3.7v1.7h.1a4.1 4.1 0 0 1 3.7-2c3.9 0 4.6 2.6 4.6 6z" },
            ].map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                className="flex h-8 w-8 items-center justify-center rounded bg-flame-500 text-white transition hover:bg-flame-600"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
                  <path d={s.d} />
                </svg>
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
