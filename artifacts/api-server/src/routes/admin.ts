import { Router, type IRouter, type Request, type Response } from "express";
import { timingSafeEqual } from "node:crypto";
import { db, purchasesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { logger } from "../lib/logger";

const router: IRouter = Router();

// Verifies the x-admin-token header against the ADMIN_TOKEN secret.
// Returns true when authorised; otherwise writes an error response and returns false.
function requireAdmin(req: Request, res: Response): boolean {
  const token = process.env.ADMIN_TOKEN;
  if (!token) {
    res.status(503).json({ error: "Admin access is not configured (ADMIN_TOKEN is not set)" });
    return false;
  }

  const header = req.headers["x-admin-token"];
  const provided = Array.isArray(header) ? header[0] : header;
  if (!provided) {
    res.status(401).json({ error: "Missing admin token" });
    return false;
  }

  const a = Buffer.from(provided);
  const b = Buffer.from(token);
  const ok = a.length === b.length && timingSafeEqual(a, b);
  if (!ok) {
    res.status(401).json({ error: "Invalid admin token" });
    return false;
  }
  return true;
}

// POST /api/admin/grant-access  { email }
// Manually grants deck access to a paying customer without a second payment.
router.post("/admin/grant-access", async (req: Request, res: Response) => {
  if (!requireAdmin(req, res)) return;

  const { email } = req.body as { email?: string };
  if (!email || !email.includes("@")) {
    res.status(400).json({ error: "A valid email address is required" });
    return;
  }

  const normalised = email.trim().toLowerCase();
  try {
    const existing = await db
      .select({ id: purchasesTable.id })
      .from(purchasesTable)
      .where(eq(purchasesTable.email, normalised))
      .limit(1);

    if (existing.length > 0) {
      res.json({ success: true, email: normalised, alreadyHadAccess: true });
      return;
    }

    await db
      .insert(purchasesTable)
      .values({ email: normalised, stripeSessionId: "admin-backfill" })
      .onConflictDoNothing();

    logger.info({ email: normalised }, "Admin granted deck access (backfill)");
    res.json({ success: true, email: normalised, alreadyHadAccess: false });
  } catch (err) {
    logger.error({ err }, "Admin grant-access failed");
    res.status(500).json({ error: "Database error" });
  }
});

// GET /api/admin/check?email=
// Reports whether an email currently has access and how it was granted.
router.get("/admin/check", async (req: Request, res: Response) => {
  if (!requireAdmin(req, res)) return;

  const { email } = req.query;
  if (!email || typeof email !== "string") {
    res.status(400).json({ error: "email query param required" });
    return;
  }

  const normalised = email.trim().toLowerCase();
  try {
    const rows = await db
      .select({
        id: purchasesTable.id,
        stripeSessionId: purchasesTable.stripeSessionId,
        createdAt: purchasesTable.createdAt,
      })
      .from(purchasesTable)
      .where(eq(purchasesTable.email, normalised))
      .limit(1);

    res.json({ email: normalised, hasAccess: rows.length > 0, record: rows[0] ?? null });
  } catch (err) {
    logger.error({ err }, "Admin check failed");
    res.status(500).json({ error: "Database error" });
  }
});

// GET /api/admin — a small owner-facing page to check and grant access.
router.get("/admin", (_req: Request, res: Response) => {
  res.type("html").send(ADMIN_PAGE);
});

const ADMIN_PAGE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex, nofollow" />
<title>Reclaim & Return — Admin</title>
<style>
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #f4efe8; color: #2b2320; display: flex; justify-content: center; padding: 32px 16px; }
  .card { width: 100%; max-width: 460px; background: #fff; border: 1px solid #e6ddd0; border-radius: 16px; padding: 28px; box-shadow: 0 8px 24px rgba(0,0,0,.06); }
  h1 { font-size: 20px; margin: 0 0 4px; }
  p.sub { margin: 0 0 20px; color: #7a6f64; font-size: 14px; line-height: 1.5; }
  label { display: block; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; color: #8a7d70; margin: 16px 0 6px; }
  input { width: 100%; padding: 12px 14px; border: 1px solid #ddd2c4; border-radius: 10px; font-size: 15px; }
  .row { display: flex; gap: 10px; margin-top: 20px; }
  button { flex: 1; padding: 13px; border: 0; border-radius: 12px; font-size: 15px; font-weight: 600; cursor: pointer; }
  button.grant { background: #8a5a44; color: #fff; }
  button.check { background: #ece3d6; color: #4a3f36; }
  button:disabled { opacity: .6; cursor: default; }
  #out { margin-top: 20px; padding: 14px; border-radius: 10px; font-size: 14px; line-height: 1.5; display: none; white-space: pre-wrap; }
  #out.ok { display: block; background: #e7f2e7; color: #1f5130; }
  #out.err { display: block; background: #f6e4e0; color: #8a2b1c; }
</style>
</head>
<body>
  <div class="card">
    <h1>Grant deck access</h1>
    <p class="sub">Enter a customer's email to grant Reclaim &amp; Return access without a second payment. The email is normalised to lowercase before saving.</p>

    <label for="token">Admin token</label>
    <input id="token" type="password" autocomplete="off" placeholder="Your admin token" />

    <label for="email">Customer email</label>
    <input id="email" type="email" autocomplete="off" placeholder="customer@email.com" />

    <div class="row">
      <button class="check" id="checkBtn">Check</button>
      <button class="grant" id="grantBtn">Grant access</button>
    </div>

    <div id="out"></div>
  </div>

<script>
  const out = document.getElementById("out");
  function show(ok, msg) { out.className = ok ? "ok" : "err"; out.textContent = msg; }
  function token() { return document.getElementById("token").value.trim(); }
  function email() { return document.getElementById("email").value.trim(); }

  async function check() {
    if (!token()) return show(false, "Enter your admin token.");
    if (!email()) return show(false, "Enter a customer email.");
    try {
      const res = await fetch("/api/admin/check?email=" + encodeURIComponent(email()), {
        headers: { "x-admin-token": token() },
      });
      const data = await res.json();
      if (!res.ok) return show(false, data.error || "Request failed.");
      show(true, data.hasAccess
        ? data.email + " already has access (granted via " + (data.record?.stripeSessionId || "unknown") + ")."
        : data.email + " does NOT have access yet.");
    } catch { show(false, "Network error."); }
  }

  async function grant() {
    if (!token()) return show(false, "Enter your admin token.");
    if (!email()) return show(false, "Enter a customer email.");
    try {
      const res = await fetch("/api/admin/grant-access", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-token": token() },
        body: JSON.stringify({ email: email() }),
      });
      const data = await res.json();
      if (!res.ok) return show(false, data.error || "Request failed.");
      show(true, data.alreadyHadAccess
        ? data.email + " already had access — nothing to change."
        : "Access granted to " + data.email + ". They can now log in with this email.");
    } catch { show(false, "Network error."); }
  }

  document.getElementById("checkBtn").addEventListener("click", check);
  document.getElementById("grantBtn").addEventListener("click", grant);
</script>
</body>
</html>`;

export default router;
