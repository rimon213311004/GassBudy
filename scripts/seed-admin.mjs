/**
 * Creates (or promotes) the first admin account.
 *   npm run seed
 * Credentials come from SEED_ADMIN_* in .env.
 */
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const {
  MONGODB_URI,
  MONGODB_DB = "gasbuddy",
  SEED_ADMIN_NAME = "Gas Buddy Admin",
  SEED_ADMIN_EMAIL,
  SEED_ADMIN_PASSWORD,
} = process.env;

if (!MONGODB_URI) throw new Error("MONGODB_URI missing from .env");
if (!SEED_ADMIN_EMAIL || !SEED_ADMIN_PASSWORD) {
  throw new Error("SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD are required in .env");
}

const UserSchema = new mongoose.Schema(
  {
    name: String,
    email: { type: String, unique: true, lowercase: true },
    password: String,
    role: { type: String, default: "client" },
    status: { type: String, default: "active" },
    loginCount: { type: Number, default: 0 },
    inquiryCount: { type: Number, default: 0 },
  },
  { timestamps: true, strict: false }
);

const User = mongoose.models.User || mongoose.model("User", UserSchema);

await mongoose.connect(MONGODB_URI, { dbName: MONGODB_DB });
console.log(`✔ Connected to ${MONGODB_DB}`);

const email = SEED_ADMIN_EMAIL.toLowerCase().trim();
const existing = await User.findOne({ email });

if (existing) {
  existing.role = "admin";
  existing.status = "active";
  existing.password = await bcrypt.hash(SEED_ADMIN_PASSWORD, 12);
  await existing.save();
  console.log(`✔ Existing account ${email} promoted to admin and password reset.`);
} else {
  await User.create({
    name: SEED_ADMIN_NAME,
    email,
    password: await bcrypt.hash(SEED_ADMIN_PASSWORD, 12),
    role: "admin",
    status: "active",
  });
  console.log(`✔ Admin created: ${email}`);
}

console.log("\n  Sign in at http://localhost:3000/login");
console.log(`  Email:    ${email}`);
console.log(`  Password: ${SEED_ADMIN_PASSWORD}`);
console.log("\n  ⚠ Change this password after your first sign-in.\n");

await mongoose.disconnect();
process.exit(0);
