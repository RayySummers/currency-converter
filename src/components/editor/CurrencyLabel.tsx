import type { Currency } from "~/utils/currencies";

// Flag, code, and name, shared by every editor row.
export function CurrencyLabel({ currency }: { currency: Currency }) {
  return (
    <span className="flex min-w-0 flex-1 items-center gap-3">
      <span
        aria-hidden="true"
        className="flex size-11 shrink-0 items-center justify-center rounded-[16px] bg-surface-container-high text-xl leading-none"
      >
        {currency.flag}
      </span>
      <span className="min-w-0">
        <span className="block text-[15px] leading-5 font-extrabold text-on-surface">
          {currency.code}
        </span>
        <span className="block truncate text-xs text-on-surface-variant">
          {currency.name}
        </span>
      </span>
    </span>
  );
}
