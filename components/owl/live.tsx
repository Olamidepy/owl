"use client";

import * as React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";

import { BLOCKSCOUT, type BsTx } from "@/lib/owl/blockscout";
import { eth, fmt, label, short } from "@/lib/owl/analyze";
import { cn } from "@/lib/utils";

type Stats = { coin_price: string; gas_prices: { average: number } | null; transactions_today: string; total_blocks: string };

export function useChainStats() {
  return useQuery({
    queryKey: ["chain-stats"],
    queryFn: async () => (await fetch(`${BLOCKSCOUT}/stats`)).json() as Promise<Stats>,
    refetchInterval: 15_000,
  });
}

/** One-line live bar: real Ethereum numbers, refreshed every few seconds. */
export function LiveTicker({ className }: { className?: string }) {
  const { data } = useChainStats();
  const today = data ? Number(data.transactions_today).toLocaleString("en-US") : "—";
  return (
    <div className={cn("label flex items-center justify-center gap-3 px-4 py-3 text-center", className)}>
      <span className="relative flex size-2">
        <span className="absolute inline-flex size-full animate-ping bg-orange opacity-60" />
        <span className="relative inline-flex size-2 bg-orange" />
      </span>
      <span>
        Ethereum: <b className="num font-medium">{today}</b> transactions today. Owl can explain every one.
      </span>
      {data ? (
        <span className="hidden text-muted-foreground md:inline">
          · ETH ${Number(data.coin_price).toLocaleString("en-US", { maximumFractionDigits: 0 })} · Gas {data.gas_prices?.average ?? "—"} gwei · Block #{Number(data.total_blocks).toLocaleString("en-US")}
        </span>
      ) : null}
    </div>
  );
}

function decodeTx(t: BsTx) {
  const v = eth(t.value);
  const types = t.transaction_types ?? [];
  if (t.status === "error") return { kind: "FAIL", text: `${short(t.from.hash)} tried ${t.method ?? "a call"} and it failed` };
  if (t.created_contract) return { kind: "DEPLOY", text: `${short(t.from.hash)} deployed a new contract` };
  if (t.raw_input?.startsWith("0x095ea7b3")) return { kind: "APPROVE", text: `${short(t.from.hash)} approved spending on ${label(t.to)}` };
  if (types.includes("token_transfer") && t.to?.name) return { kind: "SWAP", text: `${short(t.from.hash)} moved tokens through ${label(t.to)}` };
  if (v > 0 && !types.includes("contract_call")) return { kind: "SEND", text: `${short(t.from.hash)} sent ${fmt(v)} ETH to ${label(t.to)}` };
  if (v > 0) return { kind: "CALL", text: `${short(t.from.hash)} paid ${fmt(v)} ETH into ${label(t.to)}` };
  return { kind: "CALL", text: `${short(t.from.hash)} called ${t.method ?? "a function"} on ${label(t.to)}` };
}

/** A real feed: the latest Ethereum transactions, decoded into plain sentences as they land. */
export function LiveFeed({ className, rows = 7, dark }: { className?: string; rows?: number; dark?: boolean }) {
  const [items, setItems] = React.useState<(BsTx & { _k: string })[]>([]);
  useQuery({
    queryKey: ["latest-txs"],
    queryFn: async () => {
      const list = (await (await fetch(`${BLOCKSCOUT}/main-page/transactions`)).json()) as BsTx[];
      setItems((prev) => {
        const seen = new Set(prev.map((p) => p.hash));
        const fresh = list.filter((t) => !seen.has(t.hash)).map((t) => ({ ...t, _k: t.hash }));
        return [...fresh, ...prev].slice(0, rows);
      });
      return list.length;
    },
    refetchInterval: 6_000,
  });

  return (
    <div className={cn("font-mono text-[12.5px]", className)}>
      <AnimatePresence initial={false}>
        {items.map((t) => {
          const d = decodeTx(t);
          return (
            <motion.div
              key={t._k}
              layout
              initial={{ opacity: 0, y: -14, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.2, 0.7, 0.1, 1] }}
              className={cn("grid grid-cols-[70px_1fr_auto] items-center gap-3 border-b px-4 py-2.5", dark ? "border-white/10" : "border-border")}
            >
              <span className={cn("label w-fit px-1.5 py-0.5 text-[10px]", d.kind === "FAIL" ? "bg-destructive/15 text-destructive" : d.kind === "APPROVE" ? "bg-orange text-white" : dark ? "bg-white/10 text-white/80" : "bg-orange-soft text-foreground")}>
                {d.kind}
              </span>
              <span className="truncate">{d.text}</span>
              <Link href={`/app?address=${t.from.hash}`} className={cn("label text-[10px] hover:text-orange", dark ? "text-white/40" : "text-muted-foreground")}>
                Explain →
              </Link>
            </motion.div>
          );
        })}
      </AnimatePresence>
      {items.length === 0 ? <p className={cn("px-4 py-6", dark ? "text-white/40" : "text-muted-foreground")}>Listening to Ethereum…</p> : null}
    </div>
  );
}
