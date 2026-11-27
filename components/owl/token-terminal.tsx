"use client";

import * as React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { ExternalLink, Sparkles } from "lucide-react";

import { CandleChart } from "@/components/owl/charts";
import { DecodeText } from "@/components/owl/decode-text";
import { Identicon } from "@/components/owl/identicon";
import { CopyAddress } from "@/components/site/copy-address";
import { LogoTile } from "@/components/site/logo";
import { fmt, label, short, usd } from "@/lib/owl/analyze";
import { EXPLORER, fetchTokenHolders, fetchTokenInfo } from "@/lib/owl/blockscout";
import { candles, pool as fetchPool, TIMEFRAMES, topPool, trades as fetchTrades, type Pool, type Timeframe, type Window } from "@/lib/owl/gecko";
import { cn } from "@/lib/utils";

const WINDOWS: { k: Window; l: string }[] = [
  { k: "m5", l: "5M" },
  { k: "h1", l: "1H" },
  { k: "h6", l: "6H" },
  { k: "h24", l: "24H" },
];

const price = (n: number) => {
  if (!n) return "$0";
  if (n >= 1) return `$${n.toLocaleString("en-US", { maximumFractionDigits: 4 })}`;
  // DEX-style subscript zeros: $0.0₄1753
  const s = n.toFixed(20).split(".")[1];
  const zeros = s.match(/^0*/)?.[0].length ?? 0;
  if (zeros < 4) return `$${n.toPrecision(4)}`;
  const sub = String(zeros).split("").map((d) => "₀₁₂₃₄₅₆₇₈₉"[Number(d)]).join("");
  return `$0.0${sub}${s.slice(zeros, zeros + 4)}`;
};

const ago = (t: number) => {
  const s = Math.max(0, (Date.now() - t) / 1000);
  if (s < 60) return `${Math.floor(s)}s`;
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  return `${Math.floor(s / 86400)}d`;
};

/**
 * DEX-style terminal for any Ethereum token: candles, pool stats, trades, holders and Owl's read.
 * `side` lets the trade page put the swap card in the sidebar.
 */
export function TokenTerminal({ token, poolId, side, brand }: { token: string; poolId?: string; side?: React.ReactNode; brand?: boolean }) {
  const [frame, setFrame] = React.useState<Timeframe>("15m");
  const [win, setWin] = React.useState<Window>("h24");
  const [tab, setTab] = React.useState<"trades" | "holders">("trades");

  const info = useQuery({ queryKey: ["token-info", token], queryFn: ({ signal }) => fetchTokenInfo(token, signal), staleTime: 60_000 });
  const poolQ = useQuery({
    queryKey: ["pool", token, poolId],
    queryFn: ({ signal }) => (poolId ? fetchPool(poolId, signal) : topPool(token, signal)),
    refetchInterval: 20_000,
  });
  const p = poolQ.data ?? null;
  const ohlc = useQuery({ queryKey: ["ohlc", p?.address, frame], enabled: Boolean(p), queryFn: ({ signal }) => candles(p!.address, frame, signal), refetchInterval: 30_000 });
  const tr = useQuery({ queryKey: ["trades", p?.address], enabled: Boolean(p), queryFn: ({ signal }) => fetchTrades(p!.address, token, signal), refetchInterval: 15_000 });
  const holders = useQuery({ queryKey: ["holders", token], queryFn: ({ signal }) => fetchTokenHolders(token, signal), staleTime: 60_000 });

  const sym = info.data?.symbol ?? "…";
  const name = info.data?.name ?? "Loading";
  const supply = info.data?.total_supply ? Number(info.data.total_supply) / 10 ** Number(info.data.decimals ?? 18) : 0;
  const mcap = p ? (p.marketCap ?? p.priceUsd * supply) : 0;

  return (
    <div className="mx-auto grid max-w-[1240px] border-x lg:grid-cols-[1fr_360px]">
      {/* main column */}
      <div className="min-w-0 border-b lg:border-r lg:border-b-0">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b px-4 py-3">
          <span className="flex items-center gap-2">
            {brand ? <LogoTile className="size-7" /> : <Identicon address={token} className="size-7 p-0.5" />}
            <span className="font-semibold">{sym}</span>
            <span className="text-muted-foreground">/ ETH</span>
          </span>
          {p ? <span className="label text-muted-foreground">{p.dex.replace(/-ethereum$/, "").replace(/-/g, " ")} · {short(p.address)}</span> : null}
          <div className="ml-auto flex border">
            {(Object.keys(TIMEFRAMES) as Timeframe[]).map((t, i) => (
              <button key={t} type="button" onClick={() => setFrame(t)} className={cn("label px-2.5 py-1.5", i > 0 && "border-l", frame === t ? "bg-ink text-white" : "hover:bg-white")}>
                {t}
              </button>
            ))}
          </div>
        </div>
        <div className="relative h-[460px] bg-white">
          {ohlc.data?.length ? (
            <CandleChart data={ohlc.data} />
          ) : (
            <div className="hatch absolute inset-0 grid place-items-center">
              <span className="bg-background px-4 py-2 text-sm text-muted-foreground">
                {poolQ.isLoading || ohlc.isLoading ? "Loading candles…" : p ? "No trades in this window yet." : "No pool yet. The chart goes live when trading opens."}
              </span>
            </div>
          )}
        </div>

        <div className="flex border-t">
          {(["trades", "holders"] as const).map((t) => (
            <button key={t} type="button" onClick={() => setTab(t)} className={cn("label relative border-r px-5 py-3", tab === t ? "bg-white text-foreground" : "text-muted-foreground hover:text-foreground")}>
              {tab === t ? <span className="absolute top-0 left-0 h-0.5 w-full bg-orange" /> : null}
              {t === "trades" ? "Transactions" : "Top holders"}
            </button>
          ))}
        </div>
        {tab === "trades" ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="label border-y text-left text-muted-foreground">
                  <th className="px-4 py-2.5 font-normal">Age</th>
                  <th className="px-4 py-2.5 font-normal">Type</th>
                  <th className="px-4 py-2.5 text-right font-normal">USD</th>
                  <th className="px-4 py-2.5 text-right font-normal">{sym}</th>
                  <th className="px-4 py-2.5 text-right font-normal">ETH</th>
                  <th className="px-4 py-2.5 text-right font-normal">Price</th>
                  <th className="px-4 py-2.5 font-normal">Trader</th>
                </tr>
              </thead>
              <tbody className="font-mono text-[12.5px]">
                {(tr.data ?? []).slice(0, 25).map((t, i) => (
                  <motion.tr key={t.hash + i} initial={{ opacity: 0, backgroundColor: "rgba(255,108,26,0.15)" }} animate={{ opacity: 1, backgroundColor: "rgba(255,108,26,0)" }} transition={{ duration: 1.2 }} className="border-b">
                    <td className="px-4 py-2 text-muted-foreground">{ago(t.time)}</td>
                    <td className={cn("px-4 py-2 font-sans font-medium", t.kind === "buy" ? "text-up" : "text-down")}>{t.kind === "buy" ? "Buy" : "Sell"}</td>
                    <td className={cn("num px-4 py-2 text-right", t.kind === "buy" ? "text-up" : "text-down")}>{usd(t.usd)}</td>
                    <td className="num px-4 py-2 text-right">{fmt(t.tokenAmount)}</td>
                    <td className="num px-4 py-2 text-right">{fmt(t.ethAmount)}</td>
                    <td className="num px-4 py-2 text-right">{price(t.price)}</td>
                    <td className="px-4 py-2">
                      <Link href={`/app?address=${t.trader}`} className="hover:text-orange">{short(t.trader)}</Link>
                      <a href={`${EXPLORER}/tx/${t.hash}`} target="_blank" rel="noopener noreferrer" className="ml-2 text-muted-foreground hover:text-orange">↗</a>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
            {!tr.data?.length ? <p className="px-4 py-8 text-sm text-muted-foreground">{p ? "Waiting for trades…" : "Trades appear here once the pool opens."}</p> : null}
          </div>
        ) : (
          <ul>
            {(holders.data?.items ?? []).slice(0, 15).map((h, i) => {
              const amt = Number(h.value) / 10 ** Number(info.data?.decimals ?? 18);
              const pct = supply ? (amt / supply) * 100 : 0;
              return (
                <li key={h.address.hash} className="grid grid-cols-[28px_1fr_120px_70px] items-center gap-3 border-b px-4 py-2.5 text-sm">
                  <span className="font-mono text-xs text-muted-foreground">{i + 1}</span>
                  <Link href={`/app?address=${h.address.hash}`} className="truncate hover:text-orange">{label(h.address)}</Link>
                  <span className="h-2 bg-secondary"><span className="block h-full bg-orange" style={{ width: `${Math.max(1, pct)}%` }} /></span>
                  <span className="num text-right font-mono text-xs">{pct.toFixed(2)}%</span>
                </li>
              );
            })}
            {!holders.data?.items?.length ? <li className="px-4 py-8 text-sm text-muted-foreground">No holders yet.</li> : null}
          </ul>
        )}
      </div>

      {/* sidebar */}
      <aside className="min-w-0">
        <div className="border-b p-5">
          <div className="flex items-center gap-3">
            {brand ? <LogoTile className="size-11" /> : <Identicon address={token} className="size-11 p-0.5" />}
            <div className="min-w-0">
              <p className="truncate text-lg font-semibold">{name}</p>
              <p className="label text-muted-foreground">{sym} · Ethereum</p>
            </div>
          </div>
          <CopyAddress address={token} className="mt-3" />
        </div>

        {side ? <div className="border-b p-4">{side}</div> : null}

        <div className="grid grid-cols-2 border-b">
          <Tile k="Price USD" v={p ? price(p.priceUsd) : "—"} className="border-r" big />
          <Tile k="Price ETH" v={p ? `${fmt(p.priceNative, 4)}` : "—"} big />
        </div>
        <div className="grid grid-cols-3 border-b">
          <Tile k="Liquidity" v={p ? usd(p.liquidity) : "—"} className="border-r" />
          <Tile k="FDV" v={p ? usd(p.fdv) : "—"} className="border-r" />
          <Tile k="Mkt cap" v={p ? usd(mcap) : "—"} />
        </div>
        <div className="grid grid-cols-4 border-b">
          {WINDOWS.map((w, i) => {
            const c = p?.change[w.k] ?? 0;
            return (
              <button key={w.k} type="button" onClick={() => setWin(w.k)} className={cn("px-2 py-3 text-center", i > 0 && "border-l", win === w.k ? "bg-white" : "hover:bg-white/60")}>
                <span className="label block text-muted-foreground">{w.l}</span>
                <span className={cn("num mt-1 block text-sm font-semibold", c > 0 ? "text-up" : c < 0 ? "text-down" : "")}>{p ? `${c > 0 ? "+" : ""}${c.toFixed(2)}%` : "—"}</span>
              </button>
            );
          })}
        </div>
        <Split p={p} win={win} />
        <OwlRead p={p} sym={sym} holders={holders.data?.items ?? []} supply={supply} decimals={Number(info.data?.decimals ?? 18)} holdersCount={info.data?.holders_count} />
        <div className="flex flex-wrap gap-2 p-5">
          {[
            { l: "Etherscan", h: `${EXPLORER}/token/${token}` },
            { l: "DEX Screener", h: `https://dexscreener.com/ethereum/${token}` },
            { l: "Uniswap", h: `https://app.uniswap.org/swap?chain=mainnet&inputCurrency=NATIVE&outputCurrency=${token}` },
          ].map((x) => (
            <a key={x.l} href={x.h} target="_blank" rel="noopener noreferrer" className="label flex items-center gap-1.5 border px-3 py-2 hover:border-orange hover:text-orange">
              {x.l} <ExternalLink className="size-3" />
            </a>
          ))}
        </div>
      </aside>
    </div>
  );
}

function Tile({ k, v, className, big }: { k: string; v: string; className?: string; big?: boolean }) {
  return (
    <div className={cn("px-4 py-3 text-center", className)}>
      <p className="label text-muted-foreground">{k}</p>
      <p className={cn("num mt-1 truncate font-semibold", big ? "text-lg" : "text-sm")}>{v}</p>
    </div>
  );
}

function Split({ p, win }: { p: Pool | null; win: Window }) {
  const t = p?.txns[win] ?? { buys: 0, sells: 0, buyers: 0, sellers: 0 };
  const rows = [
    { k: "Txns", v: t.buys + t.sells, a: "Buys", av: t.buys, b: "Sells", bv: t.sells },
    { k: "Volume", v: p ? usd(p.volume[win]) : "—", a: "Buyers", av: t.buyers, b: "Sellers", bv: t.sellers },
  ];
  return (
    <div className="grid gap-4 border-b p-5">
      {rows.map((r) => {
        const total = Math.max(1, r.av + r.bv);
        return (
          <div key={r.k} className="grid grid-cols-[90px_1fr] items-center gap-4">
            <div>
              <p className="label text-muted-foreground">{r.k}</p>
              <p className="num mt-1 text-lg font-semibold">{r.v}</p>
            </div>
            <div>
              <div className="flex justify-between text-xs">
                <span className="label text-muted-foreground">{r.a} <b className="num text-foreground">{r.av}</b></span>
                <span className="label text-muted-foreground">{r.b} <b className="num text-foreground">{r.bv}</b></span>
              </div>
              <div className="mt-2 flex h-1.5 gap-0.5">
                <motion.span className="bg-up" initial={{ width: 0 }} animate={{ width: `${(r.av / total) * 100}%` }} transition={{ duration: 0.6 }} />
                <motion.span className="bg-down" initial={{ width: 0 }} animate={{ width: `${(r.bv / total) * 100}%` }} transition={{ duration: 0.6 }} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function OwlRead({ p, sym, holders, supply, decimals, holdersCount }: { p: Pool | null; sym: string; holders: { address: { hash: string; name?: string | null; is_contract?: boolean; metadata?: { tags?: { name: string; tagType?: string }[] } | null }; value: string }[]; supply: number; decimals: number; holdersCount?: string | null }) {
  const lines: string[] = [];
  if (!p) lines.push(`${sym} has no trading pool yet, so there is nothing to read onchain. Owl will start the moment trading opens.`);
  else {
    const t = p.txns.h24;
    lines.push(`${sym} trades in a ${p.dex.includes("v4") ? "Uniswap v4" : "DEX"} pool with ${usd(p.liquidity)} of liquidity.`);
    if (t.buys + t.sells) lines.push(`Last 24h: ${t.buys} buys vs ${t.sells} sells from ${t.buyers + t.sellers ? `${t.buyers} buyers and ${t.sellers} sellers` : "a few wallets"}, ${usd(p.volume.h24)} volume. Price ${p.change.h24 >= 0 ? "up" : "down"} ${Math.abs(p.change.h24).toFixed(2)}%.`);
    else lines.push("No trades in the last 24 hours.");
  }
  const people = holders.filter((h) => !h.address.is_contract);
  if (supply && people[0]) {
    const pct = (Number(people[0].value) / 10 ** decimals / supply) * 100;
    lines.push(`The largest wallet outside the pool holds ${pct.toFixed(2)}% of supply${holdersCount ? `, across ${Number(holdersCount).toLocaleString("en-US")} holders` : ""}.`);
  }
  return (
    <div className="relative border-b p-5">
      <span className="absolute top-0 left-0 h-full w-1 bg-orange" />
      <p className="label flex items-center gap-1.5 text-orange"><Sparkles className="size-3" /> Owl&apos;s read</p>
      <div className="mt-3 grid gap-2 text-sm leading-relaxed">
        {lines.map((l, i) => (
          <motion.p key={l} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
            {l}
          </motion.p>
        ))}
      </div>
    </div>
  );
}

/** Small header used above the terminal. */
export function TerminalTitle({ title, accent }: { title: string; accent: string }) {
  return (
    <div className="mx-auto max-w-[1240px] border-x border-b px-4 py-6 sm:px-8">
      <h1 className="text-[clamp(2rem,4vw,3rem)] leading-none font-semibold">
        {title} <DecodeText text={accent} className="pixel text-orange" />
      </h1>
    </div>
  );
}
