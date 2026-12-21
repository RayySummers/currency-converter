import { memo, type Ref } from "react";
import { ChartNoAxesCombined, RefreshCw, SlidersHorizontal } from "lucide-react";
import { AppLogo } from "~/components/ui/AppLogo";
import { ThemeSwitcher } from "./ThemeSwitcher";

interface ConverterHeaderProps {
  editButtonRef?: Ref<HTMLButtonElement>;
  isRefreshing: boolean;
  status: string;
  onEdit: () => void;
  onOpenHistory: () => void;
  onRefresh: () => void;
}

export const ConverterHeader = memo(function ConverterHeader({
  editButtonRef,
  isRefreshing,
  status,
  onEdit,
  onOpenHistory,
  onRefresh,
}: ConverterHeaderProps) {
  return (
    <header className="shrink-0 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-3 sm:px-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <AppLogo className="m3-elevated size-10 shrink-0 rounded-[14px]" />
          <div className="min-w-0">
            <p className="truncate text-[17px] leading-5 font-extrabold tracking-[-0.03em] text-on-surface">
              Currency
            </p>
            <p className="text-[9px] leading-3 font-bold tracking-[0.2em] text-on-surface-variant uppercase">
              Converter{" "}
              <span className="normal-case tracking-normal opacity-70">
                {__APP_VERSION__}
              </span>
            </p>
          </div>
        </div>
        <ThemeSwitcher />
      </div>

      <div className="relative mt-3 flex h-10 items-center justify-between gap-2">
        <button
          type="button"
          title="Rate history"
          onClick={onOpenHistory}
          className="state-layer m3-expressive-transition inline-flex h-10 shrink-0 items-center gap-1.5 overflow-hidden rounded-full bg-secondary-container px-4 text-sm font-bold text-on-secondary-container motion-safe:hover:rounded-[14px]"
        >
          <ChartNoAxesCombined size={17} strokeWidth={2.25} />
          Charts
        </button>

        <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[11px] font-semibold text-on-surface-variant">
          <div className="relative">
            <span className="block max-w-32 truncate max-[359px]:max-w-20">
              {status}
            </span>
            <button
              type="button"
              aria-label="Refresh exchange rates"
              title="Refresh exchange rates"
              disabled={isRefreshing}
              onClick={onRefresh}
              className="state-layer pointer-events-auto absolute top-1/2 left-full ml-1 inline-flex size-9 -translate-y-1/2 items-center justify-center overflow-hidden rounded-full text-primary motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-sheet hover:bg-surface-container-high disabled:cursor-wait disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                strokeWidth={2.25}
                className={
                  isRefreshing ? "motion-safe:animate-spin text-primary" : undefined
                }
              />
            </button>
          </div>
        </div>

        <button
          ref={editButtonRef}
          type="button"
          aria-label="Edit currencies"
          onClick={onEdit}
          className="state-layer m3-expressive-transition inline-flex h-10 shrink-0 items-center gap-1.5 overflow-hidden rounded-full bg-primary-container px-4 text-sm font-bold text-on-primary-container motion-safe:hover:rounded-[14px]"
        >
          <SlidersHorizontal size={16} strokeWidth={2.25} />
          Edit
        </button>
      </div>
    </header>
  );
});
