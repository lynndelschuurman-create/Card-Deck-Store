/**
 * Static web server for the Expo web export (dist/).
 * Serves index.html only for known SPA routes; returns HTTP 404 for anything else.
 * Provides /status health check for Replit.
 */

const http = require("http");
const fs = require("fs");
const path = require("path");

const DIST = path.resolve(__dirname, "..", "dist");
const port = parseInt(process.env.PORT || "3000", 10);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js":   "application/javascript; charset=utf-8",
  ".mjs":  "application/javascript; charset=utf-8",
  ".css":  "text/css; charset=utf-8",
  ".json": "application/json",
  ".png":  "image/png",
  ".jpg":  "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif":  "image/gif",
  ".svg":  "image/svg+xml",
  ".ico":  "image/x-icon",
  ".woff": "font/woff",
  ".woff2":"font/woff2",
  ".ttf":  "font/ttf",
  ".map":  "application/json",
  ".txt":  "text/plain; charset=utf-8",
  ".xml":  "application/xml; charset=utf-8",
};

/**
 * Known SPA route patterns. Requests that match these receive the index.html
 * shell so client-side routing can take over. Everything else gets a real 404.
 *
 * Public indexable routes: /, /purchase, /deck, /card/<id 1-44>
 * Authenticated/utility routes kept in SPA: /login, /account, /journal
 *
 * Card IDs are enumerated explicitly (matching constants/cards.ts IDs 1-44)
 * so that /card/999 or /card/foo return a genuine 404 rather than a 200 shell.
 */
const VALID_CARD_IDS = new Set(
  Array.from({ length: 44 }, (_, i) => String(i + 1))
);

const KNOWN_ROUTES = [
  /^\/$/,
  /^\/purchase$/,
  /^\/deck$/,
  /^\/login$/,
  /^\/account$/,
  /^\/journal$/,
];

function isKnownCardRoute(pathname) {
  const match = pathname.match(/^\/card\/(.+)$/);
  return match !== null && VALID_CARD_IDS.has(match[1]);
}

function isKnownRoute(pathname) {
  return KNOWN_ROUTES.some((re) => re.test(pathname));
}

function serveFile(filePath, res) {
  if (!fs.existsSync(filePath)) return false;
  const stat = fs.statSync(filePath);
  if (stat.isDirectory()) return false;
  const ext = path.extname(filePath).toLowerCase();
  const type = MIME[ext] || "application/octet-stream";
  res.writeHead(200, { "content-type": type });
  fs.createReadStream(filePath).pipe(res);
  return true;
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url || "/", `http://localhost`);
  const pathname = url.pathname;

  // Health check
  if (pathname === "/status") {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ status: "ok" }));
    return;
  }

  // Try to serve a real static file (JS, CSS, images, robots.txt, sitemap.xml, etc.)
  const exactPath = path.join(DIST, pathname);
  const indexPath = path.join(DIST, pathname, "index.html");
  if (serveFile(exactPath, res)) return;
  if (serveFile(indexPath, res)) return;

  // For known SPA routes, serve the app shell so client-side routing works
  if (isKnownRoute(pathname) || isKnownCardRoute(pathname)) {
    const shell = path.join(DIST, "index.html");
    if (serveFile(shell, res)) return;
  }

  // Unknown route — return a genuine 404 so crawlers don't treat it as soft-404
  res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
  res.end("Not found");
});

server.listen(port, "0.0.0.0", () => {
  console.log(`Serving Expo web build from dist/ on port ${port}`);
});
