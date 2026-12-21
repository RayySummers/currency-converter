import { defineConfig } from "vite";

// Deliberately independent of the Start/Nitro build config: preview only the
// finalized static files at the same base path used by GitHub Pages.
export default defineConfig({
  base: "/currency-converter/",
  build: { outDir: "dist" },
  preview: { port: 4173 },
});
