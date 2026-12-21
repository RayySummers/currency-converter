import { memo } from "react";
import { ArrowUpDown, Delete } from "lucide-react";

const ACTIONS = [
  {
    input: "backspace",
    label: "Delete last digit",
    shortcut: "Backspace",
    content: <Delete size={18} />,
  },
  { input: "C", label: "Clear amount", shortcut: "C", content: "C" },
  {
    input: "swap",
    label: "Swap selected currency",
    shortcut: "S",
    content: <ArrowUpDown size={16} />,
  },
];

interface AmountActionsProps {
  onInput: (input: string) => void;
}

// The keypad is hidden on wide screens with a fine pointer, which also hid
// its clear, delete and swap keys. This bar shows exactly when the keypad
// does not, so mouse users keep those actions.
export const AmountActions = memo(function AmountActions({
  onInput,
}: AmountActionsProps) {
  return (
    <div
      role="group"
      aria-label="Amount actions"
      className="hidden shrink-0 justify-end gap-2 border-t border-outline-variant/60 bg-surface-container-low px-4 py-3 lg:flex [@media(any-pointer:coarse)]:hidden"
    >
      {ACTIONS.map((action) => (
        <button
          key={action.input}
          type="button"
          aria-label={action.label}
          title={`${action.label} (${action.shortcut})`}
          onClick={() => onInput(action.input)}
          className={`state-layer m3-expressive-transition flex h-10 min-w-10 items-center justify-center overflow-hidden rounded-full px-4 text-sm font-bold motion-safe:active:scale-[0.92] motion-safe:active:rounded-[14px] ${
            action.input === "swap"
              ? "bg-primary text-on-primary"
              : "bg-secondary-container text-on-secondary-container"
          }`}
        >
          {action.content}
        </button>
      ))}
    </div>
  );
});
