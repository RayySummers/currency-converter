import { useCallback, useEffect, useRef, useState } from "react";
import {
  applyTheme,
  DEFAULT_THEME_PREFERENCE,
  loadThemePreference,
  saveThemePreference,
  SYSTEM_THEME_QUERY,
  type ThemePreference,
} from "~/utils/theme";

// Owns the preference, while applyTheme owns all global DOM side effects.
// The media listener is installed once and reads the latest preference by ref.
export function useThemePreference() {
  const [preference, setPreferenceState] = useState<ThemePreference>(
    DEFAULT_THEME_PREFERENCE,
  );
  const preferenceRef = useRef<ThemePreference>(preference);

  useEffect(() => {
    const media = window.matchMedia(SYSTEM_THEME_QUERY);
    const savedPreference = loadThemePreference();
    preferenceRef.current = savedPreference;
    setPreferenceState(savedPreference);
    applyTheme(savedPreference, media.matches, document);

    const handleSystemThemeChange = () => {
      if (preferenceRef.current === "system") {
        applyTheme("system", media.matches, document);
      }
    };
    media.addEventListener("change", handleSystemThemeChange);
    return () => media.removeEventListener("change", handleSystemThemeChange);
  }, []);

  const setPreference = useCallback((nextPreference: ThemePreference) => {
    preferenceRef.current = nextPreference;
    setPreferenceState(nextPreference);
    saveThemePreference(nextPreference);
    applyTheme(
      nextPreference,
      window.matchMedia(SYSTEM_THEME_QUERY).matches,
      document,
    );
  }, []);

  return { preference, setPreference };
}
