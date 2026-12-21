import { mkdirSync } from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";

const themeStorageKey = "currency-app:theme-preference:v1";
const themeColors = { light: "#fbf9f4", dark: "#101411" } as const;
const mockedRates = {
  EUR: 1,
  GBP: 0.85,
  USD: 1.08,
  KRW: 1440,
  THB: 38.5,
  ISK: 150,
  JPY: 163,
};
const mockedCurrencies = [
  { code: "EUR", name: "Euro", flag: "🇪🇺", symbol: "€" },
  { code: "GBP", name: "British Pound", flag: "🇬🇧", symbol: "£" },
  { code: "ISK", name: "Icelandic Króna", flag: "🇮🇸", symbol: "kr." },
  { code: "JPY", name: "Japanese Yen", flag: "🇯🇵", symbol: "¥" },
  { code: "KRW", name: "Korean Won", flag: "🇰🇷", symbol: "₩" },
  { code: "THB", name: "Thai Baht", flag: "🇹🇭", symbol: "฿" },
  { code: "USD", name: "United States Dollar", flag: "🇺🇸", symbol: "$" },
];

async function gotoConverter(page: Page) {
  await page.goto("/");
  await expect(page.getByText(/^Updated /)).toBeVisible();
  await expect(page.getByRole("textbox", { name: "EUR amount" })).toHaveValue(
    "1",
  );
}

async function expectResolvedTheme(
  page: Page,
  theme: "light" | "dark",
) {
  await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.style.colorScheme),
    )
    .toBe(theme);
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute(
    "content",
    themeColors[theme],
  );
}

test.beforeEach(async ({ page }) => {
  // Each Playwright test gets a fresh browser context. Do not clear storage in
  // an init script: that would also erase the saved preference on reload.
  await page.route("**/api/exchange-rates**", (route) =>
    route.fulfill({ contentType: "application/json", json: mockedRates }),
  );
  await page.route("**/api/currencies", (route) =>
    route.fulfill({ contentType: "application/json", json: mockedCurrencies }),
  );
  await page.route("**/api/rate-history**", (route) =>
    route.fulfill({ contentType: "application/json", json: [] }),
  );
});

test("defaults to System and follows prefers-color-scheme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await gotoConverter(page);

  await expect(
    page.getByRole("button", { name: "System theme" }),
  ).toHaveAttribute("aria-pressed", "true");
  await expectResolvedTheme(page, "dark");

  await page.emulateMedia({ colorScheme: "light" });
  await expectResolvedTheme(page, "light");

  await page.emulateMedia({ colorScheme: "dark" });
  await expectResolvedTheme(page, "dark");
});

test("persists an explicit choice and only reacts to the OS in System mode", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await gotoConverter(page);

  await page.getByRole("button", { name: "Light theme" }).click();
  await expectResolvedTheme(page, "light");
  await expect
    .poll(() => page.evaluate((key) => localStorage.getItem(key), themeStorageKey))
    .toBe(JSON.stringify("light"));

  await page.emulateMedia({ colorScheme: "light" });
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Light theme" }),
  ).toHaveAttribute("aria-pressed", "true");
  await expectResolvedTheme(page, "light");

  await page.emulateMedia({ colorScheme: "dark" });
  await expectResolvedTheme(page, "light");

  await page.getByRole("button", { name: "System theme" }).click();
  await expectResolvedTheme(page, "dark");
  await page.emulateMedia({ colorScheme: "light" });
  await expectResolvedTheme(page, "light");
});

test("uses distinct semantic palettes and captures both merged themes", async ({
  page,
}) => {
  await page.setViewportSize({ width: 430, height: 932 });
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await gotoConverter(page);
  mkdirSync(path.resolve("screenshots"), { recursive: true });
  const canvas = page.locator(".m3-canvas");
  const ambientBackground = () =>
    canvas.evaluate((element) => getComputedStyle(element).backgroundImage);

  await page.getByRole("button", { name: "Light theme" }).click();
  await expectResolvedTheme(page, "light");
  const lightPrimary = await page.evaluate(() =>
    getComputedStyle(document.documentElement)
      .getPropertyValue("--m3-primary")
      .trim(),
  );
  const lightBackground = await ambientBackground();
  expect(lightBackground).toContain("95% 55% at 0% 0%");
  expect(lightBackground).toContain("80% 50% at 100% 100%");
  await expect(canvas).toHaveCSS("height", "932px");
  await expect(page.getByRole("textbox", { name: "EUR amount" })).toHaveCSS(
    "font-size",
    "48px",
  );
  await page.screenshot({ path: path.resolve("screenshots/merged-light.png") });

  await page.getByRole("button", { name: "Dark theme" }).click();
  await expectResolvedTheme(page, "dark");
  const darkPrimary = await page.evaluate(() =>
    getComputedStyle(document.documentElement)
      .getPropertyValue("--m3-primary")
      .trim(),
  );
  expect(darkPrimary).not.toBe(lightPrimary);
  expect(await ambientBackground()).not.toBe(lightBackground);
  await page.screenshot({ path: path.resolve("screenshots/merged-dark.png") });
});
