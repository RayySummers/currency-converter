import { describe, expect, it, vi } from "vitest";
import {
  DEFAULT_THEME_PREFERENCE,
  THEME_STORAGE_KEY,
  loadThemePreference,
  resolveTheme,
  saveThemePreference,
} from "./theme";

function createStorage(initialValue: string | null = null) {
  let value = initialValue;

  return {
    getItem: vi.fn(() => value),
    setItem: vi.fn((_: string, nextValue: string) => {
      value = nextValue;
    }),
  };
}

describe("theme preferences", () => {
  it("defaults to system when storage is missing or unavailable", () => {
    expect(DEFAULT_THEME_PREFERENCE).toBe("system");
    expect(loadThemePreference(null)).toBe("system");
    expect(loadThemePreference(createStorage())).toBe("system");
  });

  it("loads each supported preference and rejects malformed values", () => {
    for (const preference of ["system", "light", "dark"] as const) {
      expect(
        loadThemePreference(createStorage(JSON.stringify(preference))),
      ).toBe(preference);
    }

    expect(loadThemePreference(createStorage("not-json"))).toBe("system");
    expect(loadThemePreference(createStorage(JSON.stringify("blue")))).toBe(
      "system",
    );
    expect(loadThemePreference(createStorage(JSON.stringify({ theme: "dark" })))).toBe(
      "system",
    );
  });

  it("persists the versioned preference using the existing storage pattern", () => {
    const storage = createStorage();

    saveThemePreference("dark", storage);

    expect(storage.setItem).toHaveBeenCalledWith(
      THEME_STORAGE_KEY,
      JSON.stringify("dark"),
    );
    expect(loadThemePreference(storage)).toBe("dark");
  });

  it("ignores blocked storage reads and writes", () => {
    const storage = {
      getItem: vi.fn(() => {
        throw new Error("blocked");
      }),
      setItem: vi.fn(() => {
        throw new Error("blocked");
      }),
    };

    expect(loadThemePreference(storage)).toBe("system");
    expect(() => saveThemePreference("light", storage)).not.toThrow();
  });
});

describe("resolveTheme", () => {
  it("follows the operating system only in system mode", () => {
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
  });
});
