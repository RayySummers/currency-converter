import { createHash } from "node:crypto";
import type { Plugin } from "vite";
import { generateSW } from "workbox-build";

interface ServiceWorkerPluginOptions {
  basePath: string;
}

async function generateServiceWorker(
  outputDirectory: string,
  buildId: string,
  basePath: string,
) {
  const publicFiles = [
    "manifest.webmanifest",
    "currency-favicon.svg",
    "currency-favicon-180.png",
    "currency-favicon-192.png",
    "currency-favicon-512.png",
    "currency-maskable-192.png",
    "currency-maskable-512.png",
  ];
  const { count, size, warnings } = await generateSW({
    globDirectory: outputDirectory,
    globPatterns: [
      "assets/*.{js,css}",
      // Other Open Sans subsets are cached at runtime when a page needs them.
      "assets/open-sans-latin*-wght-normal-*.woff2",
    ],
    // The prerendered SPA shell is written after the client bundle. These URLs
    // are fetched by Workbox at installation, when the complete site is live.
    additionalManifestEntries: [
      basePath,
      ...publicFiles.map((file) => `${basePath}${file}`),
    ].map((url) => ({ url, revision: buildId })),
    navigateFallback: basePath,
    swDest: `${outputDirectory}/sw.js`,
    dontCacheBustURLsMatching: /(?:^|\/)assets\//,
    skipWaiting: true,
    clientsClaim: true,
    cleanupOutdatedCaches: true,
    runtimeCaching: [
      {
        // Rates and history remain in React Query so "Updated" stays honest.
        urlPattern: ({ url }) =>
          url.origin === "https://api.frankfurter.dev" &&
          url.pathname === "/v2/currencies",
        handler: "StaleWhileRevalidate",
        options: {
          cacheName: "currencies-cache",
          expiration: { maxEntries: 1, maxAgeSeconds: 60 * 60 * 24 * 7 },
          cacheableResponse: { statuses: [200] },
        },
      },
      {
        urlPattern: ({ request }) =>
          request.destination === "font" || request.destination === "image",
        handler: "CacheFirst",
        options: {
          cacheName: "static-assets-cache",
          expiration: { maxEntries: 30 },
          cacheableResponse: { statuses: [200] },
        },
      },
    ],
  });

  warnings.forEach((warning) => console.warn(warning));
  console.log(
    `Service worker precaches ${count} files (${(size / 1024).toFixed(1)} KiB)`,
  );
}

// Runs after the client build. Public files and the SPA shell are copied or
// prerendered later, and are explicit precache URLs above.
export function serviceWorkerPlugin({
  basePath,
}: ServiceWorkerPluginOptions): Plugin {
  return {
    name: "currency-app:service-worker",
    apply: "build",
    applyToEnvironment: (environment) => environment.name === "client",
    async writeBundle(options, bundle) {
      if (!options.dir) return;

      // Hashed asset names change with each build, and so does the shell.
      const buildId = createHash("sha256")
        .update(Object.keys(bundle).sort().join("\n"))
        .digest("hex")
        .slice(0, 16);
      await generateServiceWorker(options.dir, buildId, basePath);
    },
  };
}
