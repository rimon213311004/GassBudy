import connectDB from "@/lib/db";
import User from "@/models/User";
import Product from "@/models/Product";
import Inquiry from "@/models/Inquiry";
import LoginActivity from "@/models/LoginActivity";
import { requireRole } from "@/lib/auth";
import { ok, fail, serialize } from "@/lib/api";

export async function GET() {
  const { error } = await requireRole("admin");
  if (error) return fail(error, error === "Forbidden" ? 403 : 401);

  try {
    await connectDB();

    const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const since7d = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [
      totalClients,
      activeClients,
      totalProducts,
      totalInquiries,
      newInquiries,
      inquiries24h,
      logins24h,
      failedLogins7d,
      recentLogins,
      recentInquiries,
      topKnockers,
    ] = await Promise.all([
      User.countDocuments({ role: "client" }),
      User.countDocuments({ role: "client", status: "active" }),
      Product.countDocuments({ isActive: true }),
      Inquiry.countDocuments(),
      Inquiry.countDocuments({ status: "new" }),
      Inquiry.countDocuments({ createdAt: { $gte: since24h } }),
      LoginActivity.countDocuments({
        event: "login",
        success: true,
        createdAt: { $gte: since24h },
      }),
      LoginActivity.countDocuments({ success: false, createdAt: { $gte: since7d } }),

      // Who logged in, most recent first
      LoginActivity.find({ event: { $in: ["login", "signup"] }, success: true })
        .populate("user", "name email company role")
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),

      // Who knocked, most recent first
      Inquiry.find()
        .populate("user", "name email company")
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),

      // Clients ranked by how often they knock
      Inquiry.aggregate([
        { $group: { _id: "$email", knocks: { $sum: 1 }, name: { $last: "$name" }, company: { $last: "$company" }, last: { $max: "$createdAt" } } },
        { $sort: { knocks: -1 } },
        { $limit: 8 },
      ]),
    ]);

    return ok({
      cards: {
        totalClients,
        activeClients,
        totalProducts,
        totalInquiries,
        newInquiries,
        inquiries24h,
        logins24h,
        failedLogins7d,
      },
      recentLogins: serialize(recentLogins),
      recentInquiries: serialize(recentInquiries),
      topKnockers: serialize(topKnockers),
    });
  } catch (err) {
    console.error("[admin stats]", err);
    return fail("Could not load dashboard stats", 500);
  }
}
