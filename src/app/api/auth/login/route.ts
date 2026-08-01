import type { NextRequest } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import LoginActivity from "@/models/LoginActivity";
import { comparePassword } from "@/lib/password";
import { signSession, setSessionCookie } from "@/lib/auth";
import { getRequestMeta } from "@/lib/request-meta";
import { ok, fail, isEmail } from "@/lib/api";

export async function POST(req: NextRequest) {
  const meta = getRequestMeta(req);
  let attemptedEmail = "";

  try {
    await connectDB();
    const { email, password } = await req.json();
    attemptedEmail = String(email || "").toLowerCase().trim();

    if (!attemptedEmail || !isEmail(attemptedEmail) || !password) {
      return fail("Email and password are required");
    }

    // `password` is select:false on the schema, so ask for it explicitly.
    const user = await User.findOne({ email: attemptedEmail }).select("+password");

    const logFailure = (reason: string) =>
      LoginActivity.create({
        user: user?._id ?? null,
        email: attemptedEmail,
        name: user?.name ?? null,
        role: user?.role ?? null,
        event: "failed",
        success: false,
        reason,
        ...meta,
      });

    if (!user) {
      await logFailure("No account with that email");
      // Same message either way — don't leak which emails are registered.
      return fail("Invalid email or password", 401);
    }

    if (user.status === "suspended") {
      await logFailure("Account suspended");
      return fail("This account has been suspended. Contact Gas Buddy.", 403);
    }

    if (!(await comparePassword(password, user.password))) {
      await logFailure("Wrong password");
      return fail("Invalid email or password", 401);
    }

    user.lastLoginAt = new Date();
    user.lastLoginIp = meta.ip;
    user.loginCount = (user.loginCount || 0) + 1;
    await user.save();

    await LoginActivity.create({
      user: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
      event: "login",
      success: true,
      ...meta,
    });

    const token = await signSession({
      sub: String(user._id),
      email: user.email,
      name: user.name,
      role: user.role,
    });
    await setSessionCookie(token);

    return ok({
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
      redirectTo: user.role === "admin" ? "/admin" : "/account",
    });
  } catch (err) {
    console.error("[login]", err);
    return fail("Could not sign you in", 500);
  }
}
