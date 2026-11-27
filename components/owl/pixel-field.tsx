"use client";

import * as React from "react";

/**
 * An orange pixel mound that breathes: dense in the middle, dissolving at the edges,
 * flickering like data arriving. Pixels near the pointer light up.
 */
export function PixelField({ className, cell = 12, color = "#ff6c1a", height = 0.9 }: { className?: string; cell?: number; color?: string; height?: number }) {
  const ref = React.useRef<HTMLCanvasElement | null>(null);

  React.useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, cols = 0, rows = 0, raf = 0, seed: Float32Array;
    const mouse = { x: -1e4, y: -1e4 };
    const dpr = Math.min(2, window.devicePixelRatio || 1);

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = r.width; h = r.height;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(w / cell); rows = Math.ceil(h / cell);
      seed = new Float32Array(cols * rows).map(() => Math.random());
    };
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    };
    const onLeave = () => { mouse.x = mouse.y = -1e4; };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      const time = t / 1000;
      for (let c = 0; c < cols; c++) {
        const x = c / cols - 0.5;
        // Mound profile: wide gaussian plus a slow wave so the ridge moves.
        const ridge = Math.exp(-(x * x) / 0.06) * height + 0.08 * Math.sin(time * 0.6 + c * 0.18);
        for (let r = 0; r < rows; r++) {
          const y = 1 - r / rows; // 0 at bottom
          const i = c * rows + r;
          const density = ridge - y; // > 0 inside the mound
          const flicker = Math.sin(time * (1.2 + seed[i] * 2.2) + seed[i] * 40) * 0.5 + 0.5;
          const px = c * cell, py = r * cell;
          const dx = px - mouse.x, dy = py - mouse.y;
          const near = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / 140);
          let a = 0;
          if (density > 0.18) a = 1;
          else if (density > -0.12) a = seed[i] < (density + 0.12) / 0.3 ? 0.55 + 0.45 * flicker : 0;
          else if (seed[i] > 0.985) a = 0.35 * flicker; // stray bits of data
          a = Math.max(a, near * (seed[i] > 0.4 ? 0.9 : 0));
          if (a <= 0.02) continue;
          ctx.globalAlpha = a;
          ctx.fillStyle = color;
          const s = density > 0.18 ? cell : cell * 0.62;
          ctx.fillRect(px + (cell - s) / 2, py + (cell - s) / 2, s, s);
        }
      }
      ctx.globalAlpha = 1;
      if (!reduce) raf = requestAnimationFrame(draw);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    window.addEventListener("pointermove", onMove, { passive: true });
    canvas.addEventListener("pointerleave", onLeave);
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, [cell, color, height]);

  return <canvas ref={ref} aria-hidden="true" className={className} />;
}
