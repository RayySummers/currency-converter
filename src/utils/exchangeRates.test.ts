import { afterEach, describe, expect, it, vi } from "vitest";

async function loadFetchExchangeRates() {
  vi.resetModules();
  return (await import("./exchangeRates")).fetchExchangeRates;
}

function ratesResponse(rates: Record<string, number>) {
  return Object.entries(rates).map(([quote, rate]) => ({
    base: "EUR",
    quote,
    rate,
  }));
}

describe("fetchExchangeRates", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("requests Frankfurter directly and preserves the UI exchange-rate shape", async () => {
    const fetchExchangeRates = await loadFetchExchangeRates();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ratesResponse({ USD: 1.2, JPY: 180 }),
    });
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchExchangeRates()).resolves.toEqual({
      EUR: 1,
      USD: 1.2,
      JPY: 180,
    });
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.frankfurter.dev/v2/rates",
      expect.objectContaining({
        headers: { Accept: "application/json" },
      }),
    );
  });

  it("accepts the legacy Frankfurter response shape", async () => {
    const fetchExchangeRates = await loadFetchExchangeRates();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          base: "EUR",
          date: "2026-10-13",
          rates: { USD: 1.2 },
        }),
      }),
    );

    await expect(fetchExchangeRates()).resolves.toEqual({ EUR: 1, USD: 1.2 });
  });

  it("reuses rates for an hour and shares concurrent requests", async () => {
    const fetchExchangeRates = await loadFetchExchangeRates();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ratesResponse({ USD: 1.2 }),
    });
    vi.stubGlobal("fetch", fetchMock);

    await Promise.all([fetchExchangeRates(), fetchExchangeRates()]);
    await expect(fetchExchangeRates()).resolves.toEqual({ EUR: 1, USD: 1.2 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("rejects when Frankfurter returns an error and no rates are cached", async () => {
    const fetchExchangeRates = await loadFetchExchangeRates();
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue({ ok: false, status: 500, statusText: "Error" }),
    );

    await expect(fetchExchangeRates()).rejects.toThrow(
      "Frankfurter rates request failed: 500",
    );
  });

  it("rejects when the request fails and no rates are cached", async () => {
    const fetchExchangeRates = await loadFetchExchangeRates();
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));

    await expect(fetchExchangeRates()).rejects.toThrow("offline");
  });

  it("keeps very recent rates for a manual refresh to protect Frankfurter", async () => {
    const fetchExchangeRates = await loadFetchExchangeRates();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ratesResponse({ USD: 1.2 }),
    });
    vi.stubGlobal("fetch", fetchMock);

    await fetchExchangeRates();
    await expect(fetchExchangeRates({ fresh: true })).resolves.toEqual({
      EUR: 1,
      USD: 1.2,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("reloads after the refresh protection window and skips the HTTP cache", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(0);
    const fetchExchangeRates = await loadFetchExchangeRates();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ratesResponse({ USD: 1.2 }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ratesResponse({ USD: 1.3 }),
      });
    vi.stubGlobal("fetch", fetchMock);

    await fetchExchangeRates();
    vi.setSystemTime(60_001);
    await expect(fetchExchangeRates({ fresh: true })).resolves.toEqual({
      EUR: 1,
      USD: 1.3,
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock).toHaveBeenLastCalledWith(
      "https://api.frankfurter.dev/v2/rates",
      expect.objectContaining({ cache: "no-store" }),
    );
  });

  it("serves the last good rates when a refresh fails", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(0);
    const fetchExchangeRates = await loadFetchExchangeRates();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ratesResponse({ USD: 1.2 }),
      })
      .mockRejectedValueOnce(new Error("offline"));
    vi.stubGlobal("fetch", fetchMock);

    await fetchExchangeRates();
    vi.setSystemTime(60_001);
    await expect(fetchExchangeRates({ fresh: true })).resolves.toEqual({
      EUR: 1,
      USD: 1.2,
    });
  });
});
