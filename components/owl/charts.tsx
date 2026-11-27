"use client";

import * as React from "react";
import {
  AreaSeries,
  CandlestickSeries,
  ColorType,
  createChart,
  CrosshairMode,
  HistogramSeries,
  LineStyle,
  type IChartApi,
  type Time,
  type UTCTimestamp,
} from "lightweight-charts";

import type { Candle } from "@/lib/owl/gecko";
import { cn } from "@/lib/utils";

const ORANGE = "#ff6c1a";
const UP = "#16a34a";
const DOWN = "#e5484d";

function base(dark: boolean) {
  return {
    layout: { background: { type: ColorType.Solid, color: "transparent" }, textColor: dark ? "rgba(255,255,255,0.55)" : "#6b6a66", fontFamily: "Geist Mono, ui-monospace, monospace", fontSize: 11, attributionLogo: false },
    grid: { vertLines: { color: dark ? "rgba(255,255,255,0.05)" : "rgba(17,17,17,0.06)" }, horzLines: { color: dark ? "rgba(255,255,255,0.05)" : "rgba(17,17,17,0.06)" } },
    rightPriceScale: { borderColor: dark ? "rgba(255,255,255,0.1)" : "rgba(17,17,17,0.1)" },
    timeScale: { borderColor: dark ? "rgba(255,255,255,0.1)" : "rgba(17,17,17,0.1)", timeVisible: true, secondsVisible: false },
    crosshair: { mode: CrosshairMode.Normal, vertLine: { color: ORANGE, style: LineStyle.Dashed, labelBackgroundColor: ORANGE }, horzLine: { color: ORANGE, style: LineStyle.Dashed, labelBackgroundColor: ORANGE } },
    autoSize: true,
  } as const;
}

/** Mounts a lightweight-charts chart and hands it to `build`. Rebuilds when deps change. */
function useChart(build: (chart: IChartApi) => void, deps: React.DependencyList, dark = false) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  React.useEffect(() => {
    if (!ref.current) return;
    const chart = createChart(ref.current, base(dark));
    build(chart);
    chart.timeScale().fitContent();
    return () => chart.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return ref;
}

/** DEX-style candles with a volume histogram underneath. */
export function CandleChart({ data, className, dark, priceFormat }: { data: Candle[]; className?: string; dark?: boolean; priceFormat?: { precision: number; minMove: number } }) {
  const ref = useChart(
    (chart) => {
      const candles = chart.addSeries(CandlestickSeries, {
        upColor: UP, downColor: DOWN, borderUpColor: UP, borderDownColor: DOWN, wickUpColor: UP, wickDownColor: DOWN,
        priceFormat: { type: "price", ...(priceFormat ?? autoFormat(data)) },
      });
      candles.setData(data.map((c) => ({ time: c.time as UTCTimestamp, open: c.open, high: c.high, low: c.low, close: c.close })));
      const vol = chart.addSeries(HistogramSeries, { priceFormat: { type: "volume" }, priceScaleId: "vol" });
      chart.priceScale("vol").applyOptions({ scaleMargins: { top: 0.8, bottom: 0 } });
      candles.priceScale().applyOptions({ scaleMargins: { top: 0.08, bottom: 0.25 } });
      vol.setData(data.map((c) => ({ time: c.time as UTCTimestamp, value: c.volume, color: c.close >= c.open ? "rgba(22,163,74,0.35)" : "rgba(229,72,77,0.35)" })));
    },
    [data, dark],
    dark,
  );
  return <div ref={ref} className={cn("h-full w-full", className)} />;
}

function autoFormat(data: Candle[]) {
  const p = data.at(-1)?.close ?? 1;
  const precision = p >= 1 ? 4 : Math.min(12, Math.ceil(-Math.log10(p)) + 4);
  return { precision, minMove: Number((1 / 10 ** precision).toFixed(precision)) };
}

/** Orange area line, e.g. ETH balance over time. */
export function AreaChart({ data, className, dark }: { data: { time: string; value: number }[]; className?: string; dark?: boolean }) {
  const ref = useChart(
    (chart) => {
      chart.applyOptions({ timeScale: { timeVisible: false } });
      const s = chart.addSeries(AreaSeries, {
        lineColor: ORANGE, lineWidth: 2, topColor: "rgba(255,108,26,0.35)", bottomColor: "rgba(255,108,26,0.02)",
        priceFormat: { type: "price", precision: 4, minMove: 0.0001 },
      });
      // One point per day; lightweight-charts needs unique, ascending times.
      const seen = new Set<string>();
      s.setData(data.filter((d) => (seen.has(d.time) ? false : (seen.add(d.time), true))).map((d) => ({ time: d.time as Time, value: d.value })));
    },
    [data, dark],
    dark,
  );
  return <div ref={ref} className={cn("h-full w-full", className)} />;
}

/** In vs out per week, as a mirrored histogram. */
export function FlowChart({ data, className }: { data: { week: string; in: number; out: number }[]; className?: string }) {
  const ref = useChart(
    (chart) => {
      chart.applyOptions({ timeScale: { timeVisible: false } });
      const inS = chart.addSeries(HistogramSeries, { color: UP, priceFormat: { type: "price", precision: 4, minMove: 0.0001 } });
      const outS = chart.addSeries(HistogramSeries, { color: ORANGE, priceFormat: { type: "price", precision: 4, minMove: 0.0001 } });
      inS.setData(data.map((d) => ({ time: d.week as Time, value: d.in })));
      outS.setData(data.map((d) => ({ time: d.week as Time, value: -d.out })));
    },
    [data],
  );
  return <div ref={ref} className={cn("h-full w-full", className)} />;
}

/** GitHub-style grid of the last N weeks; each square is a day, orange means busy. */
export function Heatmap({ data, weeks = 26, className }: { data: { date: string; count: number }[]; weeks?: number; className?: string }) {
  const map = new Map(data.map((d) => [d.date, d.count]));
  const max = Math.max(1, ...data.map((d) => d.count));
  const today = new Date();
  // Monday of this week, then back (weeks - 1) weeks, so the last column is the current week.
  const start = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - ((today.getUTCDay() + 6) % 7) - (weeks - 1) * 7));
  const cells = Array.from({ length: weeks * 7 }, (_, i) => {
    const d = new Date(start.getTime() + i * 864e5);
    const key = d.toISOString().slice(0, 10);
    return { key, n: map.get(key) ?? 0, future: d > today };
  });
  return (
    <div className={cn("grid grid-flow-col grid-rows-7 gap-[3px]", className)} style={{ gridTemplateColumns: `repeat(${weeks}, minmax(0, 1fr))` }}>
      {cells.map((c, i) => (
        <span
          key={c.key}
          title={`${c.key}: ${c.n} move${c.n === 1 ? "" : "s"}`}
          className="aspect-square transition-transform hover:scale-150"
          style={{
            background: c.future ? "transparent" : c.n === 0 ? "rgba(17,17,17,0.07)" : `rgba(255,108,26,${0.25 + 0.75 * (c.n / max)})`,
            animation: `px-pop 0.4s ${i * 3}ms both`,
          }}
        />
      ))}
      <style>{`@keyframes px-pop{from{opacity:0;transform:scale(.3)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
}
