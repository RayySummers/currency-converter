import { StrictMode, startTransition } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { StartClient } from "@tanstack/react-start/client";

startTransition(() => {
  const app = (
    <StrictMode>
      <StartClient />
    </StrictMode>
  );

  if (import.meta.env.PROD) {
    // The production build is a prerendered SPA shell, not SSR application
    // content. Mount it as a client root instead of hydrating an empty shell.
    createRoot(document).render(app);
    return;
  }

  hydrateRoot(document, app);
});
