import { cp, rm, mkdir } from "node:fs/promises";
import path from "node:path";

// Static site: the production build just copies the hand-built site/ tree
// verbatim into dist/public (the publicDir configured in artifact.toml).
const root = import.meta.dirname;
const src = path.resolve(root, "site");
const out = path.resolve(root, "dist/public");

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await cp(src, out, { recursive: true });

console.log(`Copied ${src} -> ${out}`);
