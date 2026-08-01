import type { NextRequest } from "next/server";
import connectDB from "@/lib/db";
import LoginActivity from "@/models/LoginActivity";
import { getSession, clearSessionCookie } from "@/lib/auth";
import { getRequestMeta } from "@/lib/request-meta";
import { ok } from "@/lib/api";

export async function POST(req: NextRequest) {
  const session = await getSession();

  if (session) {
    try {
      await connectDB();
      await LoginActivity.create({
        user: session.sub,
        email: session.email,
        name: session.name,
        role: session.role,
        event: "logout",
        success: true,
        ...getRequestMeta(req),
      });
    } catch (err) {
      // Never block sign-out on a logging failure.
      console.error("[logout] activity log failed", err);
    }
  }

  await clearSessionCookie();
  return ok({ loggedOut: true });
}
