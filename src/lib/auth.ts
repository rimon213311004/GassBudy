import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";

export const COOKIE_NAME = process.env.COOKIE_NAME || "gb_session";
const EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

const secretKey = new TextEncoder().encode(
  process.env.JWT_SECRET || "dev-only-insecure-secret-change-me"
);

export type Role = "admin" | "client";

export type SessionPayload = {
  sub: string; // user id
  email: string;
  name: string;
  role: Role;
};

export async function signSession(payload: SessionPayload) {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(EXPIRES_IN)
    .sign(secretKey);
}

export async function verifySession(
  token?: string | null
): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey, {
      algorithms: ["HS256"],
    });
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

/** Read the session in a Server Component / Route Handler. */
export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  return verifySession(store.get(COOKIE_NAME)?.value);
}

/** Read the session inside middleware (Edge, no `cookies()` helper). */
export async function getSessionFromRequest(req: NextRequest) {
  return verifySession(req.cookies.get(COOKIE_NAME)?.value);
}

export async function setSessionCookie(token: string) {
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.set(COOKIE_NAME, "", { httpOnly: true, path: "/", maxAge: 0 });
}

/** Throws-free guard for route handlers. */
export async function requireRole(...roles: Role[]) {
  const session = await getSession();
  if (!session) return { session: null, error: "Not authenticated" as const };
  if (roles.length && !roles.includes(session.role)) {
    return { session, error: "Forbidden" as const };
  }
  return { session, error: null };
}
