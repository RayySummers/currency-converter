import { expect, test } from "@playwright/test";
import {
  FRANKFURTER_CURRENCIES_URL,
  FRANKFURTER_HISTORY_ROUTE,
  FRANKFURTER_RATES_URL,
  frankfurterCurrencies,
  frankfurterRates,
} from "./frankfurter";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.clear();
  });
  await page.route(FRANKFURTER_CURRENCIES_URL, (route) =>
    route.fulfill({
      contentType: "application/json",
      json: frankfurterCurrencies,
    }),
  );
  await page.route(FRANKFURTER_HISTORY_ROUTE, (route) =>
    route.fulfill({ contentType: "application/json", json: [] }),
  );
});

test("converts a currency added while offline from cached rates", async ({
  page,
}) => {
  const rateRequests: string[] = [];
  let isOffline = false;
  await page.route(FRANKFURTER_RATES_URL, async (route) => {
    rateRequests.push(route.request().url());
    if (isOffline) {
      await route.abort("internetdisconnected");
      return;
    }
    await route.fulfill({
      contentType: "application/json",
      json: frankfurterRates,
    });
  });

  await page.goto("./");
  await expect(page.getByText(/^Updated /)).toBeVisible();
  isOffline = true;

  await page.getByRole("button", { name: "Edit currencies" }).click();
  await page.getByRole("button", { name: "Add GBP" }).click();
  await page.getByRole("button", { name: "Done" }).click();

  await expect(page.getByRole("textbox", { name: "GBP amount" })).toHaveValue(
    "0.85\u2009",
  );
  await expect(page.getByText(/^Updated /)).toBeVisible();
  // One request covers every currency, so editing the list needs no network.
  expect(rateRequests).toHaveLength(1);
  expect(new URL(rateRequests[0]).searchParams.has("quotes")).toBe(false);
});
