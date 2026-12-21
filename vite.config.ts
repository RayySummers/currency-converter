import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { nitro } from "nitro/vite";
import path from "path";
import { readFileSync } from "node:fs";
import { serviceWorkerPlugin } from "./scripts/serviceWorkerPlugin.ts";

const GITHUB_PAGES_BASE = "/currency-converter/";
const packageJson = JSON.parse(
  readFileSync(new URL("./package.json", import.meta.url), "utf8"),
) as { version: string };
// Shown in the UI so it is obvious whether the phone has the new build.
const APP_VERSION = `v${packageJson.version} · ${new Date().toISOString().slice(0, 10)}`;

export default defineConfig(({ command }) => {
  const isProductionBuild = command === "build";

  return {
    define: { __APP_VERSION__: JSON.stringify(APP_VERSION) },
    base: isProductionBuild ? GITHUB_PAGES_BASE : "/",
    server: {
      port: 3000,
    },
    resolve: {
      tsconfigPaths: true,
      alias: {
        "~": path.resolve(import.meta.dirname, "./src"),
      },
    },
    plugins: [
      tailwindcss(),
      tanstackStart({
        srcDirectory: "src",
        client: { entry: "entry-client" },
        router: {
          basepath: isProductionBuild ? "/currency-converter" : "/",
        },
        // Start prerenders a client-only shell. The custom output path becomes
        // .output/public/index.html after the router base path is removed.
        ...(isProductionBuild
          ? {
              spa: {
                enabled: true,
                maskPath: GITHUB_PAGES_BASE,
                prerender: { outputPath: "/currency-converter/index" },
              },
            }
          : {}),
      }),
      viteReact(),
      serviceWorkerPlugin({ basePath: GITHUB_PAGES_BASE }),
      // Nitro is used only while prerendering the SPA shell. The build script
      // removes its intermediate server output and publishes only dist/.
      nitro(),
    ],
  };
});
