export const THEME_STORAGE_KEY = "currency-app:theme-preference:v1";
export const DEFAULT_THEME_PREFERENCE = "system" as const;
export const SYSTEM_THEME_QUERY = "(prefers-color-scheme: dark)";

export const THEME_COLORS = {
  light: "#fbf9f4",
  dark: "#101411",
} as const;

export type ThemePreference = "system" | "light" | "dark";
export type ResolvedTheme = Exclude<ThemePreference, "system">;

type ThemeStorage = Pick<Storage, "getItem" | "setItem">;

function getBrowserStorage(): ThemeStorage | null {
  if (typeof window === "undefined") return null;

  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function isThemePreference(value: unknown): value is ThemePreference {
  return value === "system" || value === "light" || value === "dark";
}

export function loadThemePreference(
  storage = getBrowserStorage(),
): ThemePreference {
  if (!storage) return DEFAULT_THEME_PREFERENCE;

  try {
    const storedValue = storage.getItem(THEME_STORAGE_KEY);
    if (!storedValue) return DEFAULT_THEME_PREFERENCE;
    const preference: unknown = JSON.parse(storedValue);
    return isThemePreference(preference)
      ? preference
      : DEFAULT_THEME_PREFERENCE;
  } catch {
    return DEFAULT_THEME_PREFERENCE;
  }
}

export function saveThemePreference(
  preference: ThemePreference,
  storage = getBrowserStorage(),
): void {
  if (!storage) return;

  try {
    storage.setItem(THEME_STORAGE_KEY, JSON.stringify(preference));
  } catch {
    // Theme switching still works when storage is blocked; it just is not saved.
  }
}

export function resolveTheme(
  preference: ThemePreference,
  prefersDark: boolean,
): ResolvedTheme {
  return preference === "system"
    ? prefersDark
      ? "dark"
      : "light"
    : preference;
}

// Applied by the hook and by the tiny pre-hydration script below. Keeping the
// DOM updates here makes color-scheme and browser chrome change atomically.
export function applyTheme(
  preference: ThemePreference,
  prefersDark: boolean,
  documentObject: Document,
): ResolvedTheme {
  const theme = resolveTheme(preference, prefersDark);
  const root = documentObject.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  documentObject
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", THEME_COLORS[theme]);
  return theme;
}

// Runs before hydration to prevent a canvas flash. React owns the meta tag, so
// browser chrome is updated by applyTheme immediately after hydration instead.
export const THEME_INIT_SCRIPT = `(() => {
  let preference = "system";
  try {
    const value = localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});
    const saved = value ? JSON.parse(value) : "system";
    if (["system", "light", "dark"].includes(saved)) preference = saved;
  } catch {}
  const dark = matchMedia(${JSON.stringify(SYSTEM_THEME_QUERY)}).matches;
  const theme = preference === "system" ? (dark ? "dark" : "light") : preference;
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
})();`;
