import {
  lazy,
  Suspense,
  useCallback,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { ArrowLeftRight } from "lucide-react";
import type { Currency } from "~/utils/currencies";
import { formatChangePercent, formatRate } from "~/utils/format";
import {
  DEFAULT_RATE_HISTORY_RANGE,
  RATE_HISTORY_RANGES,
  summarizeRateHistory,
  useRateHistory,
  type RateHistoryRange,
} from "~/utils/rateHistory";
import { Sheet, SheetDoneButton } from "../ui/Sheet";

const loadRateChart = () => import("./RateChart");

// Chart.js stays out of the main bundle. The converter preloads it while
// idle, so the sheet rarely waits for it.
export const preloadRateChart = loadRateChart;

const RateChart = lazy(() =>
  loadRateChart().then((module) => ({ default: module.RateChart })),
);

function getDefaultQuote(currencies: Currency[], base: string) {
  return (
    currencies.find((currency) => currency.code !== base)?.code ??
    (base === "EUR" ? "USD" : "EUR")
  );
}

function ChartMessage({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 text-center text-sm text-on-surface-variant">
      {children}
    </div>
  );
}

interface RateHistorySheetProps {
  currencies: Currency[];
  initialBase: string;
  onClose: () => void;
}

// Exchange rate history for the selected currency against one of the
// other active currencies.
export function RateHistorySheet({
  currencies,
  initialBase,
  onClose,
}: RateHistorySheetProps) {
  const [base, setBase] = useState(initialBase);
  const [quote, setQuote] = useState(() =>
    getDefaultQuote(currencies, initialBase),
  );
  const [range, setRange] = useState<RateHistoryRange>(
    DEFAULT_RATE_HISTORY_RANGE,
  );
  const { points, error, refetch } = useRateHistory({ base, quote, range });
  const summary = useMemo(
    () => (points ? summarizeRateHistory(points) : null),
    [points],
  );
  const quoteOptions = useMemo(
    () => currencies.filter((currency) => currency.code !== base),
    [base, currencies],
  );

  const swap = useCallback(() => {
    setBase(quote);
    setQuote(base);
  }, [base, quote]);

  let chartContent: ReactNode;
  if (error && !points) {
    chartContent = (
      <ChartMessage>
        <p className="font-semibold text-on-surface">Couldn't load rate history</p>
        <button
          type="button"
          onClick={refetch}
          className="state-layer overflow-hidden rounded-full bg-primary px-6 py-3 font-bold text-on-primary"
        >
          Retry
        </button>
      </ChartMessage>
    );
  } else if (!points) {
    chartContent = <ChartMessage>Loading rate history...</ChartMessage>;
  } else if (points.length === 0) {
    chartContent = <ChartMessage>No history for this pair.</ChartMessage>;
  } else {
    chartContent = (
      <Suspense fallback={<ChartMessage>Loading chart...</ChartMessage>}>
        <RateChart
          label={`${base} to ${quote} exchange rate chart`}
          points={points}
        />
      </Suspense>
    );
  }

  return (
    <Sheet labelledBy="rate-history-title" onClose={onClose}>
      <div className="flex shrink-0 items-center justify-between px-3 py-3 pl-6">
        <h2
          id="rate-history-title"
          className="text-2xl font-extrabold tracking-[-0.035em]"
        >
          Rate history
        </h2>
        <SheetDoneButton />
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-4 pb-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-[26px] leading-9 font-extrabold tracking-[-0.035em] tabular-nums">
              {summary
                ? `1 ${base} = ${formatRate(summary.latest)} ${quote}`
                : `${base} to ${quote}`}
            </p>
            <p className="h-5 text-sm text-on-surface-variant tabular-nums">
              {summary ? (
                <>
                  <span
                    className={
                      summary.changePercent < 0
                        ? "font-bold text-error"
                        : "font-bold text-primary"
                    }
                  >
                    {formatChangePercent(summary.changePercent)}
                  </span>{" "}
                  over {range}
                </>
              ) : null}
            </p>
          </div>
          <button
            type="button"
            aria-label="Swap currencies"
            title="Swap currencies"
            onClick={swap}
            className="state-layer m3-expressive-transition inline-flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary-container text-on-secondary-container motion-safe:active:rounded-[16px]"
          >
            <ArrowLeftRight size={16} />
          </button>
        </div>

        <div
          role="group"
          aria-label="Range"
          className="grid shrink-0 grid-cols-5 gap-1 rounded-full bg-surface-container-high p-1.5"
        >
          {RATE_HISTORY_RANGES.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={option === range}
              onClick={() => setRange(option)}
              className={`state-layer m3-expressive-transition h-10 overflow-hidden rounded-full text-sm font-bold ${
                option === range
                  ? "bg-primary-container text-on-primary-container"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              {option}
            </button>
          ))}
        </div>

        <div className="min-h-56 flex-1 rounded-[28px] bg-surface-container-lowest/45 p-2">
          {chartContent}
        </div>

        <p className="h-4 shrink-0 text-xs text-on-surface-variant tabular-nums">
          {summary
            ? `Low ${formatRate(summary.low)} · High ${formatRate(summary.high)}`
            : null}
        </p>

        <section className="space-y-2">
          <h3 className="px-2 text-[11px] font-extrabold tracking-[0.14em] text-on-surface-variant uppercase">
            Compare with
          </h3>
          <div
            role="group"
            aria-label="Compare with"
            className="flex flex-wrap gap-2"
          >
            {quoteOptions.map((currency) => (
              <button
                key={currency.code}
                type="button"
                aria-pressed={currency.code === quote}
                onClick={() => setQuote(currency.code)}
                className={`state-layer m3-expressive-transition flex h-10 items-center gap-1.5 overflow-hidden rounded-full border px-4 text-sm font-bold ${
                  currency.code === quote
                    ? "border-primary/30 bg-primary-container text-on-primary-container"
                    : "border-outline-variant bg-surface-container text-on-surface hover:bg-surface-container-high"
                }`}
              >
                <span aria-hidden="true">{currency.flag}</span>
                {currency.code}
              </button>
            ))}
          </div>
        </section>

        <p className="text-center text-xs text-on-surface-variant">
          Reference rates from Frankfurter
        </p>
      </div>
    </Sheet>
  );
}
