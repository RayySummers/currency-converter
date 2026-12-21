import { useEffect, useRef, useState } from "react";
import {
  CategoryScale,
  Chart,
  Filler,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
  type ChartConfiguration,
} from "chart.js";
import { formatRate } from "~/utils/format";
import type { RateHistoryPoint } from "~/utils/rateHistory";
import type { ResolvedTheme } from "~/utils/theme";

// Registering only the line chart parts keeps the lazy chunk small.
Chart.register(
  CategoryScale,
  Filler,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
);

const LONG_RANGE_DAYS = 180;

Chart.defaults.font.family =
  '"Open Sans Variable", "Open Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

const dayFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});
const monthFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const fullDateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

function parseDate(date: string) {
  return new Date(`${date}T00:00:00Z`);
}

function getChartColors() {
  const styles = getComputedStyle(document.documentElement);
  const read = (role: string) => styles.getPropertyValue(`--m3-${role}`).trim();
  return {
    primary: read("primary"),
    surface: read("surface"),
    surfaceHigh: read("surface-container-high"),
    onSurface: read("on-surface"),
    onSurfaceVariant: read("on-surface-variant"),
    outlineVariant: read("outline-variant"),
  };
}

function withAlpha(hex: string, alpha: number) {
  const match = /^#([\da-f]{6})$/i.exec(hex);
  if (!match) return hex;
  const value = Number.parseInt(match[1], 16);
  return `rgba(${(value >> 16) & 255}, ${(value >> 8) & 255}, ${value & 255}, ${alpha})`;
}

// Ranges over half a year label months; shorter ones label days.
function isLongRange(chart: Chart) {
  const labels = chart.data.labels as string[];
  if (labels.length < 2) return false;

  const days =
    (parseDate(labels[labels.length - 1]).getTime() -
      parseDate(labels[0]).getTime()) /
    (1000 * 60 * 60 * 24);
  return days > LONG_RANGE_DAYS;
}

function createChartConfig(): ChartConfiguration<"line", number[], string> {
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const colors = getChartColors();

  return {
    type: "line",
    data: {
      labels: [],
      datasets: [
        {
          data: [],
          borderColor: colors.primary,
          borderWidth: 3,
          borderCapStyle: "round",
          borderJoinStyle: "round",
          fill: "start",
          backgroundColor: ({ chart }) => {
            const { ctx, chartArea } = chart;
            if (!chartArea) return "transparent";

            const gradient = ctx.createLinearGradient(
              0,
              chartArea.top,
              0,
              chartArea.bottom,
            );
            gradient.addColorStop(0, withAlpha(colors.primary, 0.28));
            gradient.addColorStop(1, withAlpha(colors.primary, 0));
            return gradient;
          },
          pointRadius: 0,
          pointHoverRadius: 5,
          pointHoverBackgroundColor: colors.primary,
          pointHoverBorderColor: colors.surface,
          pointHoverBorderWidth: 3,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: reduceMotion ? false : { duration: 420, easing: "easeOutQuart" },
      // Touching anywhere above a date shows its rate, not only the line.
      interaction: { mode: "index", intersect: false },
      plugins: {
        tooltip: {
          displayColors: false,
          backgroundColor: colors.surfaceHigh,
          borderColor: colors.outlineVariant,
          borderWidth: 1,
          cornerRadius: 16,
          padding: 12,
          titleColor: colors.onSurfaceVariant,
          bodyColor: colors.onSurface,
          bodyFont: { weight: "bold" },
          callbacks: {
            title: ([item]) => fullDateFormat.format(parseDate(item.label)),
            label: (item) => formatRate(item.parsed.y ?? 0),
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          border: { display: false },
          ticks: {
            color: colors.onSurfaceVariant,
            font: { size: 11, weight: 600 },
            maxRotation: 0,
            maxTicksLimit: 4,
            callback(value) {
              const date = parseDate(this.getLabelForValue(Number(value)));
              return isLongRange(this.chart)
                ? monthFormat.format(date)
                : dayFormat.format(date);
            },
          },
        },
        y: {
          position: "right",
          grid: { color: withAlpha(colors.outlineVariant, 0.65) },
          border: { display: false },
          ticks: {
            color: colors.onSurfaceVariant,
            font: { size: 11, weight: 600 },
            maxTicksLimit: 5,
            callback: (value) => formatRate(Number(value)),
          },
        },
      },
    },
  };
}

interface RateChartProps {
  label: string;
  points: RateHistoryPoint[];
}

// The chart updates in place for new data and is recreated only when the CSS
// theme changes, keeping ordinary range and pair switches lightweight.
export function RateChart({ label, points }: RateChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<Chart<"line", number[], string>>(null);
  const [theme, setTheme] = useState<ResolvedTheme>(() =>
    typeof document !== "undefined" &&
    document.documentElement.dataset.theme === "dark"
      ? "dark"
      : "light",
  );

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setTheme(
        document.documentElement.dataset.theme === "dark" ? "dark" : "light",
      );
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const chart = new Chart(canvasRef.current!, createChartConfig());
    chartRef.current = chart;

    return () => {
      chart.destroy();
      chartRef.current = null;
    };
  }, [theme]);

  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;

    chart.data.labels = points.map((point) => point.date);
    chart.data.datasets[0].data = points.map((point) => point.rate);
    chart.update();
  }, [points, theme]);

  return (
    <div className="relative h-full w-full">
      <canvas ref={canvasRef} role="img" aria-label={label} />
    </div>
  );
}
