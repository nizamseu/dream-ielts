import mongoose from "mongoose";
import { env } from "../config/env";
import { logger } from "../utils/logger";

let isConnected = false;

export async function connectMongoDB(): Promise<void> {
  if (isConnected) return;

  try {
    await mongoose.connect(env.MONGODB_URI, {
      dbName: "dream_ielts",
    });
    isConnected = true;
    logger.info("✅ MongoDB connected");
  } catch (error) {
    logger.error("❌ MongoDB connection error:", error);
    process.exit(1);
  }

  mongoose.connection.on("error", (err) => {
    logger.error("MongoDB error:", err);
  });

  mongoose.connection.on("disconnected", () => {
    logger.warn("MongoDB disconnected");
    isConnected = false;
  });
}
