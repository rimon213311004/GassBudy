"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { SectionHeading } from "@/components/ui/Section";
import {
  ReticulationIcon,
  MaintenanceIcon,
  IndustrialIcon,
  DomesticIcon,
  ProductsIcon,
  ConsultingIcon,
  ArrowCircle,
} from "@/components/ui/icons";

const SERVICES = [
  {
    title: "Reticulation System",
    blurb: "We design of Your Entire GAS System",
    href: "/services#design",
    Icon: ReticulationIcon,
  },
  {
    title: "Installation & Maintenance",
    blurb: "Tensed? We're here for You",
    href: "/services#installation",
    Icon: MaintenanceIcon,
  },
  {
    title: "Industrial Gas System",
    blurb: "We do it also for Industries",
    href: "/services#industrial",
    Icon: IndustrialIcon,
  },
  {
    title: "Domestic Gas System",
    blurb: "Domestics or else, we do all",
    href: "/services#domestic",
    Icon: DomesticIcon,
  },
  {
    title: "Gas Related Products",
    blurb: "All kinds of GAS Related Products",
    href: "/products",
    Icon: ProductsIcon,
  },
  {
    title: "Consulting & Support",
    blurb: "Need Consultant, Chill! We're for you",
    href: "/#contact",
    Icon: ConsultingIcon,
  },
];

export default function ServiceBand() {
  return (
    <section id="services" className="bg-white py-16 sm:py-20">
      <SectionHeading
        title="Our Service"
        subtitle="Powering Possibilities, Energizing Futures"
      />

      <div className="mt-12 bg-navy-900">
        <div className="mx-auto grid max-w-[1500px] grid-cols-2 md:grid-cols-3 xl:grid-cols-6">
          {SERVICES.map(({ title, blurb, href, Icon }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5, delay: i * 0.07 }}
              className="group relative border-r border-b border-white/10 last:border-r-0"
            >
              <Link
                href={href}
                className="flex h-full flex-col items-center px-5 py-10 text-center transition-colors duration-300 group-hover:bg-white/5 sm:px-6 sm:py-12"
              >
                <span className="h-14 w-14 text-flame-400 transition-transform duration-300 group-hover:-translate-y-1 sm:h-16 sm:w-16">
                  <Icon />
                </span>

                <h3 className="mt-6 text-base leading-snug font-bold text-white sm:text-lg">
                  {title}
                </h3>

                <span className="mt-4 block h-px w-10 bg-flame-500" />

                <p className="mt-4 text-xs leading-relaxed text-white/70 sm:text-sm">
                  {blurb}
                </p>

                <span className="mt-auto pt-7 text-white/60 transition-colors group-hover:text-flame-400">
                  <ArrowCircle className="h-8 w-8" />
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
