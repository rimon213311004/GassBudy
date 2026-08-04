import mongoose from "mongoose";

/**
 * Read lazily rather than throwing at import time. A module-level throw takes
 * down anything that merely *imports* this file — including a client bundle
 * that pulled it in transitively, where server-only env vars never exist.
 */
function getMongoUri() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      "MONGODB_URI is not defined. Set it in .env locally, or in the Render dashboard for production."
    );
  }
  return uri;
}

/**
 * Next.js hot-reloads modules in dev, which would otherwise open a new
 * connection on every reload until Atlas refuses them. Cache on globalThis.
 */
type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

const globalWithMongoose = globalThis as typeof globalThis & {
  _mongoose?: MongooseCache;
};

const cached: MongooseCache = globalWithMongoose._mongoose ?? {
  conn: null,
  promise: null,
};
globalWithMongoose._mongoose = cached;

export async function connectDB() {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    cached.promise = mongoose.connect(getMongoUri(), {
      dbName: process.env.MONGODB_DB || "gasbuddy",
      bufferCommands: false,
      maxPoolSize: 10,
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.promise = null;
    throw err;
  }

  return cached.conn;
}

export default connectDB;
