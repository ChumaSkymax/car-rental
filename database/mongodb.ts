import mongoose, { type Mongoose } from "mongoose";

type MongooseCache = {
  conn: Mongoose | null;
  promise: Promise<Mongoose> | null;
};

declare global {
  var mongoose: MongooseCache | undefined;
}

const MONGODB_URI = process.env.MONGODB_URI;
export const MONGODB_DB = process.env.MONGODB_DB || "drivex";

if (!MONGODB_URI) {
  throw new Error("Please define the MONGODB_URI environment variable");
}

const uri = MONGODB_URI;
const cached: MongooseCache =
  globalThis.mongoose ?? (globalThis.mongoose = { conn: null, promise: null });

async function dbConnect() {
  // readyState: 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting
  if (cached.conn && cached.conn.connection.readyState === 1) {
    return cached.conn;
  }

  // Cached connection is dead/stale (e.g. after a dev hot-reload) — drop it and
  // the resolved promise so a fresh connection is established below.
  if (cached.conn && cached.conn.connection.readyState !== 1) {
    cached.conn = null;
    cached.promise = null;
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(uri, {
      // authSource: "admin",
      dbName: MONGODB_DB,
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    // Reset so the next call can retry instead of awaiting a failed promise.
    cached.promise = null;
    throw error;
  }

  return cached.conn;
}

export default dbConnect;
