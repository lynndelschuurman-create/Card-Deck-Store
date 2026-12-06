import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema";

const { Pool } = pg;

// Netlify supplies the connection for the current deploy’s database branch.
const connectionString = process.env.NETLIFY_DB_URL || process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error(
    "No database is configured. Set NETLIFY_DB_URL or DATABASE_URL.",
  );
}

export const pool = new Pool({ connectionString });
export const db = drizzle(pool, { schema });

export * from "./schema";
