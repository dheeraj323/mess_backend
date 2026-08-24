import "dotenv/config";
import { drizzle } from "drizzle-orm/mysql2";
import { env } from "../config/env.js";
if (!env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not defined");
}

export const db = drizzle(env.DATABASE_URL);