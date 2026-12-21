import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { QUERY_CACHE_MAX_AGE } from "./queryPersistence";
import type { ExchangeRates } from "./currencies";
import { createClientCache } from "./clientCache";

interface FetchExchangeRatesOptions {
  // Use the former route's short refresh window and skip the browser HTTP cache.
  fresh?: boolean;
}

interface FrankfurterResponse {
  base: string;
  date: string;
  rates: Record<string, number>;
}

interface FrankfurterV2Rate {
  quote: string;
  rate: number;
}

const FRANKFURTER_RATES_URL = "https://api.frankfurter.dev/v2/rates";
const REFRESH_MAX_AGE_MS = 1000 * 60;
const getCachedRates = createClientCache<ExchangeRates>({
  ttlMs: 1000 * 60 * 60,
});

// One query holds every rate, so editing the currency list never needs the
// network and works offline from the persisted cache.
const EXCHANGE_RATES_QUERY_KEY = ["exchangeRates", "all"];

async function loadRates(fresh: boolean): Promise<ExchangeRates> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);

  try {
    // Without a quotes parameter Frankfurter returns every published rate.
    const response = await fetch(FRANKFURTER_RATES_URL, {
      signal: controller.signal,
      cache: fresh ? "no-store" : "default",
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`Frankfurter rates request failed: ${response.status}`);
    }

    const data: FrankfurterV2Rate[] | FrankfurterResponse =
      await response.json();
    const rates: ExchangeRates = { EUR: 1 };

    if (Array.isArray(data)) {
      data.forEach((rate) => {
        rates[rate.quote] = rate.rate;
      });
    } else {
      Object.assign(rates, data.rates);
    }

    return rates;
  } finally {
    clearTimeout(timeoutId);
  }
}

// Direct browser requests keep the same normalized shape the former API route
// returned. Failures reject when no earlier successful value is available.
export async function fetchExchangeRates({
  fresh = false,
}: FetchExchangeRatesOptions = {}): Promise<ExchangeRates> {
  return getCachedRates(
    "all",
    () => loadRates(fresh),
    fresh ? { maxAgeMs: REFRESH_MAX_AGE_MS } : undefined,
  );
}

export function useExchangeRates() {
  return useQuery({
    queryKey: EXCHANGE_RATES_QUERY_KEY,
    queryFn: () => fetchExchangeRates(),
    staleTime: 1000 * 60 * 60, // 1 hour
    gcTime: QUERY_CACHE_MAX_AGE,
    // Reopening the PWA or coming back online refetches stale rates.
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    retry: 1,
  });
}

// Cached rates stay on screen until the new ones arrive. Very recent rates may
// be reused for a manual refresh, matching the former API's upstream guard.
export function useRefreshExchangeRates() {
  const queryClient = useQueryClient();

  return useCallback(
    () =>
      queryClient.fetchQuery({
        queryKey: EXCHANGE_RATES_QUERY_KEY,
        queryFn: () => fetchExchangeRates({ fresh: true }),
        staleTime: 0,
      }),
    [queryClient],
  );
}
