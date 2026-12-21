export const FRANKFURTER_RATES_URL = "https://api.frankfurter.dev/v2/rates";
export const FRANKFURTER_CURRENCIES_URL =
  "https://api.frankfurter.dev/v2/currencies";
export const FRANKFURTER_HISTORY_ROUTE =
  /^https:\/\/api\.frankfurter\.dev\/v2\/rates\?from=/;
export const FRANKFURTER_API_ROUTE = /^https:\/\/api\.frankfurter\.dev\//;

export const mockedRates = {
  EUR: 1,
  GBP: 0.85,
  USD: 1.08,
  KRW: 1440,
  THB: 38.5,
  ISK: 150,
  JPY: 163,
};

export const mockedCurrencies = [
  { code: "EUR", name: "Euro", flag: "🇪🇺", symbol: "€" },
  { code: "GBP", name: "British Pound", flag: "🇬🇧", symbol: "£" },
  { code: "ISK", name: "Icelandic Króna", flag: "🇮🇸", symbol: "kr." },
  { code: "JPY", name: "Japanese Yen", flag: "🇯🇵", symbol: "¥" },
  { code: "KRW", name: "Korean Won", flag: "🇰🇷", symbol: "₩" },
  { code: "THB", name: "Thai Baht", flag: "🇹🇭", symbol: "฿" },
  { code: "USD", name: "United States Dollar", flag: "🇺🇸", symbol: "$" },
];

export function toFrankfurterRates(rates: Record<string, number>) {
  return Object.entries(rates)
    .filter(([quote]) => quote !== "EUR")
    .map(([quote, rate]) => ({ base: "EUR", quote, rate }));
}

export const frankfurterRates = toFrankfurterRates(mockedRates);
export const frankfurterCurrencies = mockedCurrencies.map(
  ({ code, name, symbol }) => ({ iso_code: code, name, symbol }),
);

export function toFrankfurterHistory(
  currency: string,
  points: { date: string; rate: number }[],
) {
  return points.map((point) => ({ base: "EUR", quote: currency, ...point }));
}
