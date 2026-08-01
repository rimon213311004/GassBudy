import type { NextRequest } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import LoginActivity from "@/models/LoginActivity";
import { hashPassword } from "@/lib/password";
import { signSession, setSessionCookie } from "@/lib/auth";
import { getRequestMeta } from "@/lib/request-meta";
import { ok, fail, isEmail } from "@/lib/api";

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const { name, email, password, phone, company } = await req.json();
    const meta = getRequestMeta(req);

    if (!name?.trim()) return fail("Name is required");
    if (!email || !isEmail(email)) return fail("A valid email is required");
    if (!password || password.length < 8)
      return fail("Password must be at least 8 characters");

    const normalizedEmail = String(email).toLowerCase().trim();

    if (await User.findOne({ email: normalizedEmail })) {
      return fail("An account with this email already exists", 409);
    }

    // Public signup always creates a client. Admins are made via `npm run seed`
    // or promoted from the admin dashboard — never from this endpoint.
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: await hashPassword(password),
      phone: phone?.trim(),
      company: company?.trim(),
      role: "client",
      lastLoginAt: new Date(),
      lastLoginIp: meta.ip,
      loginCount: 1,
    });

    await LoginActivity.create({
      user: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
      event: "signup",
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

    return ok(
      {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
      },
      201
    );
  } catch (err) {
    console.error("[signup]", err);
    return fail("Could not create your account", 500);
  }
}
