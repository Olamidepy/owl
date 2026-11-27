"use client";

import * as React from "react";

/** Animates a number up from zero when it scrolls into view. */
export function CountUp({ value, divide = 1, decimals = 0, prefix = "", suffix = "", duration = 1400, className }: { value: number; divide?: number; decimals?: number; prefix?: string; suffix?: string; duration?: number; className?: string }) {
  const format = (x: number) => `${prefix}${(x / divide).toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${suffix}`;
  const [n, setN] = React.useState(0);
  const ref = React.useRef<HTMLSpanElement | null>(null);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const io = new IntersectionObserver((e) => {
      if (!e.some((x) => x.isIntersecting)) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - t0) / duration);
        setN(value * (1 - Math.pow(1 - p, 4)));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value, duration]);
  return (
    <span ref={ref} className={className}>
      {format(n)}
    </span>
  );
}
