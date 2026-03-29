import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "./prisma";
import { env } from "../config/env";

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,
  trustedOrigins: [env.FRONTEND_URL],
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24,     // Update session every 24 hours
  },
  user: {
    additionalFields: {
      phone: { type: "string", required: false },
      globalRole: { type: "string", required: false, defaultValue: "STUDENT" },
      status: { type: "string", required: false, defaultValue: "ACTIVE" },
      lastLoginAt: { type: "date", required: false },
    },
  },
});
