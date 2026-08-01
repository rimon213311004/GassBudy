import mongoose, { Schema, model, models, type InferSchemaType } from "mongoose";

/**
 * Mirrors the Products mega-menu: a top-level group (e.g. "Filling Station
 * Solutions") that products hang off. `order` drives menu column order.
 */
const CategorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    description: { type: String, trim: true },
    icon: { type: String, trim: true },
    image: { url: String, publicId: String },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export type CategoryDoc = InferSchemaType<typeof CategorySchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Category = models.Category || model("Category", CategorySchema);
export default Category;
