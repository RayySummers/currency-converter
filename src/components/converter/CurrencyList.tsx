import { memo, useEffect, useLayoutEffect, useRef, type Ref } from "react";
import type { Currency } from "~/utils/currencies";
import { AMOUNT_TRAILING_SPACE, formatAmountInput } from "~/utils/format";

interface CurrencyRowProps {
  currency: Currency;
  isSelected: boolean;
  value: string;
  onSelect: (code: string) => void;
  rowRef?: Ref<HTMLLIElement>;
}

// Memoized so typing only re-renders rows whose amount changed.
const CurrencyRow = memo(function CurrencyRow({
  currency,
  isSelected,
  value,
  onSelect,
  rowRef,
}: CurrencyRowProps) {
  const amountRef = useRef<HTMLInputElement>(null);

  // Long amounts must never clip: shrink the amount font until it fits.
  useLayoutEffect(() => {
    const el = amountRef.current;
    if (!el) return;
    el.style.fontSize = "";
    let size = parseFloat(getComputedStyle(el).fontSize);
    const min = isSelected ? 22 : 14;
    let guard = 0;
    while (el.scrollWidth > el.clientWidth && size > min && guard++ < 60) {
      size -= 0.5;
      el.style.fontSize = `${size}px`;
    }
  }, [value, isSelected]);

  return (
    // Selecting a row grows it into a hero card. Height, shape, color and the
    // amount's type scale follow MiniMax's sampled expressive spring.
    <li
      ref={rowRef}
      onClick={() => onSelect(currency.code)}
      data-selected={isSelected ? "" : undefined}
      className={`state-layer relative flex cursor-pointer items-center gap-3 overflow-hidden px-4 motion-safe:animate-row-in motion-safe:transition-[height,background-color,border-radius,box-shadow] motion-safe:duration-400 motion-safe:ease-spring ${
        isSelected
          ? "m3-elevated h-32 rounded-[32px] bg-primary-container py-5 text-on-primary-container"
          : "h-[76px] rounded-[24px] bg-surface-container-low text-on-surface hover:bg-surface-container-high"
      }`}
    >
      <span
        aria-hidden="true"
        className={`flex shrink-0 items-center justify-center leading-none ${
          isSelected
            ? "size-14 rounded-[20px] bg-surface-container-lowest/55 text-3xl"
            : "size-12 rounded-[17px] bg-surface-container text-2xl"
        }`}
      >
        {currency.flag}
      </span>
      <span className="min-w-0 flex-1">
        {isSelected ? (
          <span className="mb-0.5 block text-[9px] leading-3 font-extrabold tracking-[0.16em] uppercase opacity-70">
            Base currency
          </span>
        ) : null}
        <span
          className={`block font-extrabold tracking-[-0.02em] ${
            isSelected ? "text-lg leading-6" : "text-[16px] leading-5"
          }`}
        >
          {currency.code}
        </span>
        <span
          className={`block truncate text-xs ${
            isSelected
              ? "text-on-primary-container/70"
              : "text-on-surface-variant"
          }`}
        >
          {currency.name}
        </span>
      </span>
      <input
        ref={amountRef}
        // Trailing thin space gives the glyph ink room: negative tracking pushes
        // it past the advance, and the input clips at the content edge.
        type="text"
        aria-label={`${currency.code} amount`}
        data-currency-code={currency.code}
        value={`${formatAmountInput(value)}${AMOUNT_TRAILING_SPACE}`}
        readOnly
        onClick={(event) => event.stopPropagation()}
        onFocus={() => onSelect(currency.code)}
        className={`field-sizing-content max-w-[58%] min-w-0 border-none bg-transparent text-right tabular-nums outline-none placeholder:opacity-50 motion-safe:transition-[font-size,line-height] motion-safe:duration-400 motion-safe:ease-spring ${
          isSelected
            ? "pr-[0.11em] text-[48px] leading-none font-extrabold tracking-[-0.055em] text-on-primary-container placeholder:text-on-primary-container"
            : "pr-[0.05em] text-[24px] leading-tight font-bold tracking-[-0.035em] text-on-surface placeholder:text-on-surface-variant"
        }`}
        placeholder={`0${AMOUNT_TRAILING_SPACE}`}
        inputMode="none"
      />
    </li>
  );
});

interface CurrencyListProps {
  currencies: Currency[];
  values: Record<string, string>;
  selectedCode: string;
  onSelect: (code: string) => void;
}

export function CurrencyList({
  currencies,
  values,
  selectedCode,
  onSelect,
}: CurrencyListProps) {
  const selectedRowRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    const row = selectedRowRef.current;
    if (!row) return;

    row.scrollIntoView({ block: "nearest" });
    // Keep the growing hero row in view throughout its spring transition.
    const observer = new ResizeObserver(() => {
      row.scrollIntoView({ block: "nearest" });
    });
    observer.observe(row);

    return () => observer.disconnect();
  }, [currencies.length, selectedCode]);

  return (
    <ul
      aria-label="Converted amounts"
      className="flex flex-col gap-2.5 pb-1"
    >
      {currencies.map((currency) => {
        const isSelected = currency.code === selectedCode;

        return (
          <CurrencyRow
            key={currency.code}
            currency={currency}
            isSelected={isSelected}
            value={values[currency.code] || ""}
            onSelect={onSelect}
            rowRef={isSelected ? selectedRowRef : undefined}
          />
        );
      })}
    </ul>
  );
}
