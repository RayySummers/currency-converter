import { Monitor, Moon, Sun } from "lucide-react";
import type { ComponentType } from "react";
import { useThemePreference } from "~/hooks/useThemePreference";
import type { ThemePreference } from "~/utils/theme";

const THEME_OPTIONS: {
  value: ThemePreference;
  label: string;
  icon: ComponentType<{ size?: number; strokeWidth?: number }>;
}[] = [
  { value: "system", label: "System", icon: Monitor },
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
];

export function ThemeSwitcher() {
  const { preference, setPreference } = useThemePreference();

  return (
    <div
      role="group"
      aria-label="Color theme"
      className="flex shrink-0 items-center rounded-full border border-outline-variant/70 bg-surface-container-low p-1 shadow-[inset_0_1px_0_--alpha(var(--m3-on-surface)/4%)]"
    >
      {THEME_OPTIONS.map(({ value, label, icon: Icon }) => {
        const isSelected = preference === value;
        return (
          <button
            key={value}
            type="button"
            aria-label={`${label} theme`}
            aria-pressed={isSelected}
            title={`${label} theme`}
            onClick={() => setPreference(value)}
            className={`state-layer flex size-8 items-center justify-center overflow-hidden rounded-full motion-safe:transition-[background-color,color,transform] motion-safe:duration-200 motion-safe:ease-sheet focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-safe:active:scale-90 ${
              isSelected
                ? "bg-primary-container text-on-primary-container shadow-sm"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            <Icon size={16} strokeWidth={isSelected ? 2.5 : 2} />
          </button>
        );
      })}
    </div>
  );
}
