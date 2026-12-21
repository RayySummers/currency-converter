import { useQuery } from "@tanstack/react-query";
import type { ApiCurrency, Currency } from "./currencies";
import { normalizeApiCurrencies } from "./currencies";
import { createClientCache } from "./clientCache";
import { QUERY_CACHE_MAX_AGE } from "./queryPersistence";

const getCachedCurrencies = createClientCache<Currency[]>({
  ttlMs: 1000 * 60 * 60 * 24,
});

async function loadCurrencies(): Promise<Currency[]> {
  const response = await fetch("https://api.frankfurter.dev/v2/currencies", {
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(
      `Frankfurter currencies request failed: ${response.status}`,
    );
  }

  const data: ApiCurrency[] = await response.json();
  return normalizeApiCurrencies(data);
}

// Keep returning the normalized currency list used by the UI. Failures reject
// when empty so the bundled fallback list is never cached as the real list.
export async function fetchSupportedCurrencies(): Promise<Currency[]> {
  return getCachedCurrencies("currencies", loadCurrencies);
}

export function useSupportedCurrencies() {
  return useQuery({
    queryKey: ["supportedCurrencies"],
    queryFn: fetchSupportedCurrencies,
    staleTime: 1000 * 60 * 60 * 24,
    gcTime: QUERY_CACHE_MAX_AGE,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: 1,
  });
}
