import { access, rename, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const intermediateOutput = path.join(root, ".output");
const publicOutput = path.join(intermediateOutput, "public");
const staticOutput = path.join(root, "dist");

// Fail loudly if TanStack Start's SPA output changes instead of publishing an
// incomplete directory. Nitro's server exists only to prerender this shell.
await Promise.all([
  access(path.join(publicOutput, "index.html")),
  access(path.join(publicOutput, "sw.js")),
  access(path.join(publicOutput, "manifest.webmanifest")),
]);

await rm(staticOutput, { recursive: true, force: true });
await rename(publicOutput, staticOutput);
await rm(intermediateOutput, { recursive: true, force: true });

console.log("Static GitHub Pages site: dist/ (upload its contents)");
