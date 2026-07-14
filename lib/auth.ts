import { betterAuth } from "better-auth";

import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { admin } from "better-auth/plugins";

import { MongoClient } from "mongodb";

const dbName = process.env.MONGODB_DB || "drivex";

const client = new MongoClient(process.env.MONGODB_URI!, {
  authSource: "admin",
});

await client.connect();

const db = client.db(dbName);

const adminUserIds =
  process.env.BETTER_AUTH_ADMIN_USER_IDS?.split(",")
    .map((id) => id.trim())
    .filter(Boolean) ?? [];

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),

  emailAndPassword: {
    enabled: true,
  },

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,

      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },

  // plugins: [admin(adminUserIds.length > 0 ? { adminUserIds } : undefined)],
});
