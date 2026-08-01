/**
 * Outlined line icons for the service band — drawn to match the weight and
 * feel of the reference set (thin stroke, no fill, square-ish geometry).
 */
type IconProps = { className?: string };

const base = "h-full w-full";

export function ReticulationIcon({ className = "" }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth={1.6} className={`${base} ${className}`}>
      <circle cx="20" cy="30" r="9" />
      <rect x="31" y="21" width="22" height="18" rx="2" />
      <path d="M11 48h42M16 39v9M48 39v9" strokeLinecap="round" />
      <path d="M36 21v-6h6M45 21v-4" strokeLinecap="round" />
      <path d="M20 26v8M16 30h8" strokeLinecap="round" />
    </svg>
  );
}

export function MaintenanceIcon({ className = "" }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth={1.6} className={`${base} ${className}`}>
      <rect x="10" y="22" width="34" height="16" rx="8" />
      <path d="M10 30h34M18 22v16M28 22v16M36 22v16" />
      <circle cx="18" cy="45" r="4" />
      <circle cx="38" cy="45" r="4" />
      <path d="M44 30h8l4 6v5h-6" strokeLinecap="round" />
    </svg>
  );
}

export function IndustrialIcon({ className = "" }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth={1.6} className={`${base} ${className}`}>
      <path d="M10 50V30l12 7V30l12 7V18h8v32z" strokeLinejoin="round" />
      <path d="M10 50h44" strokeLinecap="round" />
      <path d="M44 24h6M44 32h6M44 40h6" strokeLinecap="round" />
      <path d="M18 14c0-3 3-4 3-7 2 2 3 3 3 6" strokeLinecap="round" />
    </svg>
  );
}

export function DomesticIcon({ className = "" }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth={1.6} className={`${base} ${className}`}>
      <path d="M12 30 32 14l20 16" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M17 27v23h30V27" strokeLinejoin="round" />
      <rect x="26" y="36" width="12" height="14" rx="1" />
      <path d="M32 26c0-2 2-3 2-5 1.4 1.4 2 2 2 4" strokeLinecap="round" />
    </svg>
  );
}

export function ProductsIcon({ className = "" }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth={1.6} className={`${base} ${className}`}>
      <rect x="14" y="20" width="16" height="30" rx="4" />
      <rect x="34" y="28" width="16" height="22" rx="4" />
      <path d="M18 20v-4h8v4M38 28v-3h8v3" strokeLinecap="round" />
      <path d="M14 30h16M34 36h16" />
      <path d="M10 50h44" strokeLinecap="round" />
    </svg>
  );
}

export function ConsultingIcon({ className = "" }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth={1.6} className={`${base} ${className}`}>
      <path d="M12 18h30v20H26l-8 7v-7h-6z" strokeLinejoin="round" />
      <path d="M20 26h14M20 32h10" strokeLinecap="round" />
      <circle cx="46" cy="40" r="8" />
      <path d="M46 36v4l3 2" strokeLinecap="round" />
    </svg>
  );
}

export function ArrowCircle({ className = "" }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth={1.4} className={className}>
      <circle cx="16" cy="16" r="14" />
      <path d="m14 11 5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
