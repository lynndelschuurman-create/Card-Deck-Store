import { defineConfig } from "vite";
import path from "path";

const rawPort = process.env.PORT;

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

const basePath = process.env.BASE_PATH;

if (!basePath) {
  throw new Error(
    "BASE_PATH environment variable is required but was not provided.",
  );
}

// This artifact is a plain static host for the hand-built reclaim-yourself.ca
// site. The HTML/CSS in `site/` is served verbatim (no framework, no build
// transforms) so the files stay byte-for-byte identical to what is published
// to GitHub Pages.
export default defineConfig({
  root: path.resolve(import.meta.dirname, "site"),
  base: basePath,
  appType: "mpa",
  server: {
    port,
    strictPort: true,
    host: "0.0.0.0",
    allowedHosts: true,
  },
  preview: {
    port,
    host: "0.0.0.0",
    allowedHosts: true,
  },
});
