import { afterEach, describe, expect, it, vi } from "vitest";
import { registerServiceWorker } from "./serviceWorker";

describe("registerServiceWorker", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("registers the generated worker at the production base-path scope", () => {
    vi.stubEnv("PROD", true);
    vi.stubEnv("BASE_URL", "/currency-converter/");
    const register = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { serviceWorker: { register } });

    registerServiceWorker();

    expect(register).toHaveBeenCalledWith(
      `/currency-converter/sw.js?v=${encodeURIComponent(__APP_VERSION__)}`,
      { scope: "/currency-converter/" },
    );
  });

  it("does nothing during development", () => {
    vi.stubEnv("PROD", false);
    const register = vi.fn();
    vi.stubGlobal("navigator", { serviceWorker: { register } });

    registerServiceWorker();

    expect(register).not.toHaveBeenCalled();
  });
});
