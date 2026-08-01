import Image from "next/image";
import Link from "next/link";

/**
 * The logo artwork is dark-on-transparent, so on dark surfaces
 * (`variant="light"`) it is placed on a white rounded plate rather than
 * inverted — inverting would break the two brand colours.
 */
export default function Logo({
  href = "/",
  width = 168,
  variant = "dark",
  className = "",
}: {
  href?: string | null;
  width?: number;
  variant?: "dark" | "light";
  className?: string;
}) {
  const img = (
    <Image
      src="/brand/logo.png"
      alt="Gas Buddy — Reliable. Responsive. Right here."
      width={width}
      height={Math.round((width * 382) / 1335)}
      priority
      className={variant === "light" ? "rounded-md bg-white px-2 py-1.5" : ""}
    />
  );

  if (!href) return <span className={className}>{img}</span>;

  return (
    <Link href={href} className={`inline-block ${className}`}>
      {img}
    </Link>
  );
}
