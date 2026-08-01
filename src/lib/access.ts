/**
 * The whole public site is browsable without an account.
 *
 * Only two actions require signing in:
 *   1. Buying / ordering a product  → POST /api/orders
 *   2. Messaging the CEO directly   → POST /api/inquiries with source "ceo"
 *
 * Everything else — the general contact form, service enquiries, product
 * quote requests — stays open to guests so a visitor is never blocked.
 */
export const INQUIRY_SOURCES = [
  "contact",
  "product",
  "service",
  "quote",
  "ceo",
] as const;

export type InquirySource = (typeof INQUIRY_SOURCES)[number];

/** Inquiry sources a guest may NOT use. */
export const AUTH_REQUIRED_SOURCES: InquirySource[] = ["ceo"];

export function requiresLogin(source: string) {
  return AUTH_REQUIRED_SOURCES.includes(source as InquirySource);
}

/** Human-readable reason shown on the login screen. */
export const GATE_REASONS: Record<string, string> = {
  ceo: "Please sign in to send a message directly to our CEO.",
  order: "Please sign in to place an order.",
};
