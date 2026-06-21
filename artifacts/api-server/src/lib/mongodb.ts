import mongoose from "mongoose";
import { logger } from "./logger.js";

let isConnected = false;

export async function connectMongo(): Promise<void> {
  if (isConnected) return;
  const uri = process.env["MONGODB_URI"];
  if (!uri) {
    logger.warn("MONGODB_URI not set — portfolio CMS features are disabled");
    return;
  }
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
    isConnected = true;
    logger.info("MongoDB connected");
  } catch (err) {
    logger.error({ err }, "Failed to connect to MongoDB — check MONGODB_URI");
  }
}

export function isMongoConnected(): boolean {
  return isConnected;
}
