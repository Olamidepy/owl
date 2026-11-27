"use client";

import * as React from "react";

const LINES: { t: string; c?: string }[] = [
  { t: "$ owl explain name.eth", c: "text-white" },
  { t: "→ resolving ENS … 0x7a3f…91c2", c: "text-white/50" },
  { t: "→ reading transactions, transfers, balances", c: "text-white/50" },
  { t: "→ classifying: send · receive · swap · approve", c: "text-white/50" },
  { t: "→ scoring risk … done", c: "text-white/50" },
  { t: "" },
  { t: "STORY", c: "text-orange" },
  { t: "A trader: 14 buys, 9 sells, mostly on Uniswap.", c: "text-white" },
  { t: "Paid 0.21 ETH in gas. 2 transactions failed.", c: "text-white" },
  { t: "Watch out: 1 unlimited USDC approval.", c: "text-orange" },
];

/** A terminal that types out what Owl does, line by line, when it scrolls into view. */
export function Terminal() {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const [chars, setChars] = React.useState(0);
  const total = LINES.reduce((a, l) => a + l.t.length + 1, 0);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let timer = 0;
    const io = new IntersectionObserver((e) => {
      if (!e.some((x) => x.isIntersecting)) return;
      io.disconnect();
      timer = window.setInterval(() => setChars((c) => (c >= total ? (window.clearInterval(timer), c) : c + 2)), 16);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearInterval(timer);
    };
  }, [total]);

  let left = chars;
  return (
    <div ref={ref} className="border border-white/15 bg-black/60 font-mono text-[12.5px] leading-6 backdrop-blur">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2">
        <span className="flex gap-1.5">
          <span className="size-2 bg-orange" />
          <span className="size-2 bg-white/20" />
          <span className="size-2 bg-white/20" />
        </span>
        <span className="label text-[10px] text-white/40">Example output</span>
      </div>
      <div className="min-h-[270px] px-4 py-3">
        {LINES.map((l, i) => {
          const show = Math.max(0, Math.min(l.t.length, left));
          left -= l.t.length + 1;
          if (show === 0 && l.t.length > 0 && left < -l.t.length) return null;
          return (
            <div key={i} className={l.c}>
              {l.t.slice(0, show)}
              {show < l.t.length && show > 0 ? <span className="animate-blink bg-orange">&nbsp;</span> : null}
              {l.t.length === 0 ? <>&nbsp;</> : null}
            </div>
          );
        })}
        {chars >= total ? <span className="animate-blink inline-block h-4 w-2 bg-orange align-middle" /> : null}
      </div>
    </div>
  );
}
