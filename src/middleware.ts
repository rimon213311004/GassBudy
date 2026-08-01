import { NextResponse, type NextRequest } from "next/server";
import { getSessionFromRequest } from "@/lib/auth";

/**
 * Route guard:
 *  /admin/*    → admin role only
 *  /account/*  → any signed-in user
 *  /login, /signup → bounce signed-in users to their home
 */
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const session = await getSessionFromRequest(req);

  const isAdminArea = pathname.startsWith("/admin");
  const isAccountArea = pathname.startsWith("/account");
  const isAuthPage = pathname === "/login" || pathname === "/signup";

  if (isAuthPage && session) {
    const home = session.role === "admin" ? "/admin" : "/account";
    return NextResponse.redirect(new URL(home, req.url));
  }

  if ((isAdminArea || isAccountArea) && !session) {
    const login = new URL("/login", req.url);
    login.searchParams.set("next", pathname);
    return NextResponse.redirect(login);
  }

  if (isAdminArea && session?.role !== "admin") {
    return NextResponse.redirect(new URL("/account", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/account/:path*", "/login", "/signup"],
};
