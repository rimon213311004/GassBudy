import connectDB from "@/lib/db";
import User from "@/models/User";
import { getSession } from "@/lib/auth";
import { ok, fail, serialize } from "@/lib/api";

export async function GET() {
  const session = await getSession();
  if (!session) return fail("Not authenticated", 401);

  await connectDB();
  const user = await User.findById(session.sub).lean();
  if (!user) return fail("Account no longer exists", 401);

  return ok(serialize(user));
}
