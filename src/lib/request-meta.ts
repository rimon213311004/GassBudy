import type { NextRequest } from "next/server";

/** Best-effort client IP + user agent, for the login-activity log. */
export function getRequestMeta(req: NextRequest) {
  const forwarded = req.headers.get("x-forwarded-for");
  const ip =
    forwarded?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";

  return {
    ip,
    userAgent: req.headers.get("user-agent") || "unknown",
  };
}
