import { afterEach, describe, expect, it, vi } from "vitest";

async function loadFetchSupportedCurrencies() {
  vi.resetModules();
  return (await import("./supportedCurrencies")).fetchSupportedCurrencies;
}

describe("fetchSupportedCurrencies", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("requests Frankfurter directly and normalizes the UI currency shape", async () => {
    const fetchSupportedCurrencies = await loadFetchSupportedCurrencies();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [
        { iso_code: "USD", name: "United States Dollar", symbol: "$" },
        { iso_code: "EUR", name: "Euro", symbol: "€" },
      ],
    });
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchSupportedCurrencies()).resolves.toEqual([
      { code: "EUR", name: "Euro", flag: "🇪🇺", symbol: "€" },
      { code: "USD", name: "United States Dollar", flag: "🇺🇸", symbol: "$" },
    ]);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.frankfurter.dev/v2/currencies",
      { headers: { Accept: "application/json" } },
    );
  });

  it("reuses the cached currencies instead of repeating the request", async () => {
    const fetchSupportedCurrencies = await loadFetchSupportedCurrencies();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [{ iso_code: "EUR", name: "Euro", symbol: "€" }],
    });
    vi.stubGlobal("fetch", fetchMock);

    await fetchSupportedCurrencies();
    await fetchSupportedCurrencies();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("rejects when Frankfurter fails and no currencies are cached", async () => {
    const fetchSupportedCurrencies = await loadFetchSupportedCurrencies();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: false, status: 503 }),
    );

    await expect(fetchSupportedCurrencies()).rejects.toThrow(
      "Frankfurter currencies request failed: 503",
    );
  });
});
