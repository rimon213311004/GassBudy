import type { NextRequest } from "next/server";
import connectDB from "@/lib/db";
import Inquiry from "@/models/Inquiry";
import User from "@/models/User";
import Product from "@/models/Product";
import { getSession, requireRole } from "@/lib/auth";
import { getRequestMeta } from "@/lib/request-meta";
import { ok, fail, serialize, isEmail } from "@/lib/api";
import { requiresLogin } from "@/lib/access";

/**
 * POST /api/inquiries — a client "knocks".
 * Open to guests on purpose: visitors must be able to browse and contact you
 * without an account. The only exception is messaging the CEO (source "ceo"),
 * which requires a signed-in user — see src/lib/access.ts.
 */
export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const session = await getSession();
    const meta = getRequestMeta(req);

    const source = body.source || (body.product ? "product" : "contact");

    if (requiresLogin(source) && !session) {
      return fail("Please sign in to send a message to our CEO.", 401);
    }

    const name = (body.name || session?.name || "").trim();
    const email = (body.email || session?.email || "").toLowerCase().trim();
    const message = (body.message || "").trim();

    if (!name) return fail("Name is required");
    if (!email || !isEmail(email)) return fail("A valid email is required");
    if (!message) return fail("Message is required");

    let productName: string | null = null;
    if (body.product) {
      const p = await Product.findById(body.product).select("name").lean();
      productName = (p as { name?: string } | null)?.name ?? null;
    }

    const inquiry = await Inquiry.create({
      user: session?.sub ?? null,
      name,
      email,
      phone: body.phone?.trim(),
      company: body.company?.trim(),
      source,
      subject: body.subject?.trim(),
      message,
      product: body.product || null,
      productName,
      // A direct line to the CEO should not sit behind normal traffic.
      priority: source === "ceo" ? "high" : "normal",
      pageUrl: body.pageUrl || req.headers.get("referer") || null,
      ...meta,
    });

    if (session?.sub) {
      await User.findByIdAndUpdate(session.sub, { $inc: { inquiryCount: 1 } });
    }

    return ok({ id: String(inquiry._id), received: true }, 201);
  } catch (err) {
    console.error("[inquiries POST]", err);
    return fail("Could not send your message", 500);
  }
}

/**
 * GET /api/inquiries — the admin inbox.
 * ?status=new&source=product&userId=&q=&page=1
 */
export async function GET(req: NextRequest) {
  const { error } = await requireRole("admin");
  if (error) return fail(error, error === "Forbidden" ? 403 : 401);

  try {
    await connectDB();
    const sp = req.nextUrl.searchParams;
    const page = Math.max(1, Number(sp.get("page")) || 1);
    const limit = Math.min(100, Math.max(1, Number(sp.get("limit")) || 20));

    const filter: Record<string, unknown> = {};
    if (sp.get("status")) filter.status = sp.get("status");
    if (sp.get("source")) filter.source = sp.get("source");
    if (sp.get("userId")) filter.user = sp.get("userId");

    const q = sp.get("q");
    if (q) {
      filter.$or = [
        { name: { $regex: q, $options: "i" } },
        { email: { $regex: q, $options: "i" } },
        { company: { $regex: q, $options: "i" } },
        { message: { $regex: q, $options: "i" } },
      ];
    }

    const [inquiries, total, unread] = await Promise.all([
      Inquiry.find(filter)
        .populate("user", "name email company role lastLoginAt loginCount")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Inquiry.countDocuments(filter),
      Inquiry.countDocuments({ status: "new" }),
    ]);

    return ok({
      inquiries: serialize(inquiries),
      total,
      unread,
      page,
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error("[inquiries GET]", err);
    return fail("Could not load inquiries", 500);
  }
}
