"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";

import { EXAMPLES } from "@/lib/data";
import { cn } from "@/lib/utils";

/** The main input: paste a wallet, ENS name or token and go. */
export function OwlSearch({ className, initial = "", target = "/app", examples = true, dark }: { className?: string; initial?: string; target?: string; examples?: boolean; dark?: boolean }) {
  const router = useRouter();
  const [q, setQ] = React.useState(initial);
  const [focus, setFocus] = React.useState(false);
  React.useEffect(() => setQ(initial), [initial]);

  const go = (value = q) => {
    const v = value.trim();
    if (!v) return;
    router.push(`${target}?address=${encodeURIComponent(v)}`);
  };

  return (
    <div className={className}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          go();
        }}
        className={cn(
          "relative flex h-14 items-center border transition-colors",
          dark ? "border-white/20 bg-white/5" : "border-foreground bg-white",
          focus && "border-orange shadow-[4px_4px_0_0_var(--orange)]",
        )}
      >
        <Search className={cn("ml-4 size-4 shrink-0", dark ? "text-white/50" : "text-muted-foreground")} aria-hidden="true" />
        <label htmlFor="owl-q" className="sr-only">Wallet address, ENS name or token</label>
        <input
          id="owl-q"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => setFocus(true)}
          onBlur={() => setFocus(false)}
          placeholder="0x… or name.eth"
          autoComplete="off"
          spellCheck={false}
          className={cn("h-full min-w-0 flex-1 bg-transparent px-3 font-mono text-sm outline-none", dark && "text-white placeholder:text-white/35")}
        />
        <button type="submit" className="group flex h-full items-center gap-2 bg-ink px-5 font-mono text-[0.7rem] tracking-[0.12em] text-white uppercase transition-colors hover:bg-orange">
          Explain
          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </button>
      </form>
      {examples ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className={cn("label", dark ? "text-white/40" : "text-muted-foreground")}>Try</span>
          {EXAMPLES.map((e) => (
            <button
              key={e.address}
              type="button"
              onClick={() => go(e.address)}
              className={cn("label border px-2 py-1 transition-colors hover:border-orange hover:text-orange", dark ? "border-white/15 bg-ink text-white/70" : "border-border text-foreground")}
            >
              {e.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
