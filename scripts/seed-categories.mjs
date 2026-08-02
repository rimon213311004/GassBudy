/**
 * Seeds the five fixed product categories used across the site.
 *   npm run seed:categories
 * Safe to re-run — matches on slug and updates in place.
 */
import mongoose from "mongoose";

const { MONGODB_URI, MONGODB_DB = "gasbuddy" } = process.env;
if (!MONGODB_URI) throw new Error("MONGODB_URI missing from .env");

const CATEGORIES = [
  { name: "INDUSTRIAL SOLUTION", slug: "industrial-solution", order: 0, description: "Vaporizers, regulators and detection units for industrial LPG systems." },
  { name: "AUTO GAS SOLUTION", slug: "auto-gas-solution", order: 1, description: "Dispensers, conversion kits and auto tanks for vehicle refuelling." },
  { name: "HOUSEHOLD LPG SOLUTION", slug: "household-lpg-solution", order: 2, description: "Domestic regulators, reticulation piping and metering." },
  { name: "LPG", slug: "lpg", order: 3, description: "Bulk LPG supply, storage and distribution equipment." },
  { name: "Factory", slug: "factory", order: 4, description: "Large-scale factory installations and storage tanks." },
];

const CategorySchema = new mongoose.Schema(
  {
    name: String,
    slug: { type: String, unique: true, lowercase: true },
    description: String,
    icon: String,
    image: { url: String, publicId: String },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, strict: false }
);

const Category = mongoose.models.Category || mongoose.model("Category", CategorySchema);

await mongoose.connect(MONGODB_URI, { dbName: MONGODB_DB });
console.log(`✔ Connected to ${MONGODB_DB}`);

for (const c of CATEGORIES) {
  const res = await Category.findOneAndUpdate(
    { slug: c.slug },
    { $set: { ...c, isActive: true } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  console.log(`  · ${res.name}  (${res.slug})`);
}

const total = await Category.countDocuments();
console.log(`\n✔ ${CATEGORIES.length} categories seeded. ${total} total in database.\n`);

await mongoose.disconnect();
process.exit(0);
