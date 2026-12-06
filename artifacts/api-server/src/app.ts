import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import { pool } from "@workspace/db";
import router from "./routes";
import { logger } from "./lib/logger";

const app: Express = express();
let purchaseSchemaReady: Promise<void> | undefined;

// A newly provisioned managed database can be empty. Keep the tracked SQL
// migration, and initialize its one table if the platform did not apply it.
function ensurePurchaseSchema(): Promise<void> {
  purchaseSchemaReady ??= (async () => {
    const client = await pool.connect();
    try {
      const existing = await client.query<{ table_name: string | null }>(
        "SELECT to_regclass('public.purchases')::text AS table_name",
      );
      if (existing.rows[0]?.table_name) return;

      await client.query("BEGIN");
      try {
        await client.query("SELECT pg_advisory_xact_lock(1865430701)");
        await client.query(`
          CREATE TABLE IF NOT EXISTS public.purchases (
            id SERIAL PRIMARY KEY,
            email TEXT NOT NULL UNIQUE,
            stripe_session_id TEXT,
            created_at TIMESTAMP NOT NULL DEFAULT NOW()
          )
        `);
        await client.query("COMMIT");
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      }
    } finally {
      client.release();
    }
  })().catch((error: unknown) => {
    purchaseSchemaReady = undefined;
    throw error;
  });
  return purchaseSchemaReady;
}


app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
app.use(cors());

// Raw body for Stripe webhook signature verification — must come before express.json()
app.use("/api/stripe/webhook", express.raw({ type: "application/json" }));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", async (req, res, next) => {
  const usesPurchases = req.path.startsWith("/purchases/") ||
    req.path === "/stripe/webhook" ||
    req.path === "/admin/check" ||
    req.path === "/admin/grant-access";
  if (!process.env.NETLIFY_DB_URL || !usesPurchases) return next();

  try {
    await ensurePurchaseSchema();
    return next();
  } catch (error) {
    const code = error && typeof error === "object" && "code" in error &&
      typeof error.code === "string" && /^[A-Z0-9_]{2,40}$/.test(error.code)
      ? error.code : "unknown";
    logger.error({ code }, "Purchase database initialization failed");
    res.status(503).json({ error: "Buyer access is temporarily unavailable" });
  }
});

app.use("/api", router);

export default app;
