import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL is not set");
}

// HTTP driver: one round-trip per query, ideal for serverless.
// Switch to drizzle-orm/neon-serverless (WebSocket Pool) if interactive transactions are needed.
export const db = drizzle(neon(databaseUrl), { schema });

export type Database = typeof db;
export { schema };
