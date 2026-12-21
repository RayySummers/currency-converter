import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { nitro } from "nitro/vite";
import path from "path";
import { serviceWorkerPlugin } from "./scripts/serviceWorkerPlugin.ts";

const GITHUB_PAGES_BASE = "/currency-converter/";

export default defineConfig(({ command }) => {
  const isProductionBuild = command === "build";

  return {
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
