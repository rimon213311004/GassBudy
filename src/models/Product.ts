import mongoose, { Schema, model, models, type InferSchemaType } from "mongoose";

const ImageSchema = new Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    alt: { type: String, default: "" },
  },
  { _id: false }
);

const SpecSchema = new Schema(
  { label: { type: String, required: true }, value: { type: String, required: true } },
  { _id: false }
);

const ProductSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, index: "text" },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
      index: true,
    },

    shortDescription: { type: String, trim: true },
    description: { type: String, trim: true },

    brand: { type: String, trim: true, index: true },
    model: { type: String, trim: true },
    origin: { type: String, trim: true },

    specs: { type: [SpecSchema], default: [] },
    features: { type: [String], default: [] },

    images: { type: [ImageSchema], default: [] },
    // Optional .glb/.gltf for the 3D product viewer.
    model3d: { url: String, publicId: String },

    datasheet: { url: String, publicId: String, filename: String },

    price: { type: Number, default: null },
    priceOnRequest: { type: Boolean, default: true },

    isFeatured: { type: Boolean, default: false, index: true },
    isActive: { type: Boolean, default: true, index: true },
    order: { type: Number, default: 0 },
    viewCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

ProductSchema.index({ category: 1, isActive: 1, order: 1 });

export type ProductDoc = InferSchemaType<typeof ProductSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Product = models.Product || model("Product", ProductSchema);
export default Product;
