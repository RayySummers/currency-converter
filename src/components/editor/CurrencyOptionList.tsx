import { memo } from "react";
import { Check, Plus } from "lucide-react";
import type { Currency } from "~/utils/currencies";
import { CurrencyLabel } from "./CurrencyLabel";

interface CurrencyOptionListProps {
  activeCodeSet: ReadonlySet<string>;
  currencies: Currency[];
  onAdd: (code: string) => void;
}

// Currencies to add. Active ones stay in place, marked "Added", so a row
// never jumps away from under the finger right after it was tapped.
export const CurrencyOptionList = memo(function CurrencyOptionList({
  activeCodeSet,
  currencies,
  onAdd,
}: CurrencyOptionListProps) {
  return (
    <ul className="flex flex-col gap-2">
      {currencies.map((currency) => (
        <li key={currency.code}>
          {activeCodeSet.has(currency.code) ? (
            <div className="flex h-[68px] items-center gap-3 rounded-[22px] bg-surface-container-low px-3 opacity-60">
              <CurrencyLabel currency={currency} />
              <span className="flex items-center gap-1 rounded-full bg-surface-container-high px-3 py-1.5 text-xs font-bold text-on-surface-variant">
                <Check size={14} />
                Added
              </span>
            </div>
          ) : (
            <button
              type="button"
              aria-label={`Add ${currency.code}`}
              onClick={() => onAdd(currency.code)}
              className="state-layer m3-expressive-transition flex h-[68px] w-full items-center gap-3 overflow-hidden rounded-[22px] bg-surface-container px-3 text-left hover:bg-surface-container-high motion-safe:active:rounded-[16px]"
            >
              <CurrencyLabel currency={currency} />
              {currency.symbol ? (
                <span className="text-sm font-semibold text-on-surface-variant">
                  {currency.symbol}
                </span>
              ) : null}
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-container text-on-primary-container">
                <Plus size={17} strokeWidth={2.5} />
              </span>
            </button>
          )}
        </li>
      ))}
    </ul>
  );
});
