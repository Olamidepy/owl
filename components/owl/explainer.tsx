"use client";

import * as React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { AlertTriangle, ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Ban, CheckCircle2, ExternalLink, FileCode2, KeyRound, Sparkles, Wand2 } from "lucide-react";

import { AreaChart, FlowChart, Heatmap } from "@/components/owl/charts";
import { CopyAddress } from "@/components/site/copy-address";
import { DecodeText } from "@/components/owl/decode-text";
import { Tag } from "@/components/owl/frame";
import { Identicon } from "@/components/owl/identicon";
import { LiveFeed } from "@/components/owl/live";
import { OwlSearch } from "@/components/owl/search";
import { LogoMark } from "@/components/site/logo";
import { analyze, fmt, short, usd, type EventKind, type Report } from "@/lib/owl/analyze";
import { EXPLORER, fetchWallet, NotFound, resolve } from "@/lib/owl/blockscout";
import { cn } from "@/lib/utils";

const ago = (t: number) => {
  if (!t) return "";
  const s = (Date.now() - t) / 1000;
  if (s < 60) return `${Math.floor(s)}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 86400 * 60) return `${Math.floor(s / 86400)}d ago`;
  return new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "2-digit" });
};

const KIND: Record<EventKind, { icon: React.ElementType; cls: string; label: string }> = {
  buy: { icon: ArrowDownLeft, cls: "bg-up/12 text-up", label: "Buy" },
  sell: { icon: ArrowUpRight, cls: "bg-down/12 text-down", label: "Sell" },
  swap: { icon: ArrowLeftRight, cls: "bg-orange-soft text-orange", label: "Swap" },
  send: { icon: ArrowUpRight, cls: "bg-secondary text-foreground", label: "Send" },
  receive: { icon: ArrowDownLeft, cls: "bg-secondary text-foreground", label: "Receive" },
  approve: { icon: KeyRound, cls: "bg-orange text-white", label: "Approve" },
  deploy: { icon: FileCode2, cls: "bg-ink text-white", label: "Deploy" },
  fail: { icon: Ban, cls: "bg-destructive/12 text-destructive", label: "Failed" },
  call: { icon: Wand2, cls: "bg-secondary text-muted-foreground", label: "Call" },
};

export function Explainer({ query }: { query: string }) {
  const q = query.trim();
  const { data, error, isLoading } = useQuery({
    queryKey: ["wallet", q.toLowerCase()],
    enabled: Boolean(q),
    staleTime: 60_000,
    retry: 1,
    queryFn: async ({ signal }) => {
      const address = await resolve(q, signal);
      if (!address) throw new NotFound();
      const raw = await fetchWallet(address, signal);
      return analyze(address, raw);
    },
  });

  return (
    <div className="mx-auto max-w-[1240px] border-x">
      <div className="grid gap-6 border-b px-4 py-6 sm:px-8 lg:grid-cols-[1fr_520px] lg:items-center">
        <h1 className="text-[clamp(2rem,4vw,3rem)] leading-none font-semibold">
          Explain a <DecodeText text="wallet" className="pixel text-orange" />.
        </h1>
        <OwlSearch initial={q} examples={!q} />
      </div>

      {!q ? <Empty /> : isLoading ? <Reading q={q} /> : error ? <Failed q={q} notFound={error instanceof NotFound} /> : data ? <Result r={data} /> : null}
    </div>
  );
}

function Empty() {
  return (
    <div className="grid lg:grid-cols-[1fr_1.2fr]">
      <div className="border-b px-6 py-12 sm:px-8 lg:border-r lg:border-b-0">
        <Tag>No address yet</Tag>
        <p className="mt-6 max-w-md text-lg text-muted-foreground">
          Paste any Ethereum wallet or ENS name above. Owl reads it straight from the chain. Nothing to connect, nothing to sign.
        </p>
        <ul className="mt-8 grid gap-3 text-sm">
          {["A plain-English story of what it did", "Balance history, activity heatmap and money flow", "Every move decoded: buys, sells, swaps, approvals", "Risk flags you can check onchain"].map((x) => (
            <li key={x} className="flex items-center gap-3">
              <span className="size-1.5 bg-orange" />
              {x}
            </li>
          ))}
        </ul>
      </div>
      <div>
        <p className="label border-b px-4 py-3 text-muted-foreground">Or pick a live transaction</p>
        <LiveFeed rows={9} className="bg-white" />
      </div>
    </div>
  );
}

const STEPS = ["Resolving address", "Reading transactions", "Reading token transfers", "Classifying every move", "Scoring risk", "Writing the story"];

function Reading({ q }: { q: string }) {
  const [i, setI] = React.useState(0);
  React.useEffect(() => {
    const t = window.setInterval(() => setI((x) => Math.min(STEPS.length - 1, x + 1)), 650);
    return () => window.clearInterval(t);
  }, []);
  return (
    <div className="grid min-h-[480px] place-items-center px-6 py-16">
      <div className="w-full max-w-lg border bg-white">
        <div className="flex items-center gap-3 border-b px-4 py-3">
          <LogoMark className="size-5 animate-pulse text-orange" />
          <span className="label">Owl is reading</span>
          <span className="ml-auto truncate font-mono text-xs text-muted-foreground">{q.length > 20 ? short(q) : q}</span>
        </div>
        <ul className="px-4 py-4 font-mono text-sm">
          {STEPS.map((s, n) => (
            <li key={s} className={cn("flex items-center gap-3 py-1 transition-opacity", n > i ? "opacity-25" : "opacity-100")}>
              <span className={cn("size-2", n < i ? "bg-ink" : n === i ? "animate-pulse bg-orange" : "bg-secondary")} />
              {s}
              {n < i ? <span className="ml-auto text-muted-foreground">done</span> : null}
            </li>
          ))}
        </ul>
        <div className="h-1 bg-secondary">
          <motion.div className="h-full bg-orange" initial={{ width: "4%" }} animate={{ width: `${((i + 1) / STEPS.length) * 92}%` }} transition={{ duration: 0.6 }} />
        </div>
      </div>
    </div>
  );
}

function Failed({ q, notFound }: { q: string; notFound: boolean }) {
  return (
    <div className="grid min-h-[360px] place-items-center px-6 py-16 text-center">
      <div>
        <AlertTriangle className="mx-auto size-8 text-orange" />
        <p className="mt-4 text-xl font-semibold">{notFound ? "Owl couldn't find that address." : "The indexer didn't answer."}</p>
        <p className="mt-2 text-muted-foreground">
          {notFound ? `Check "${q.length > 24 ? short(q) : q}". Use a 0x address or a .eth name on Ethereum mainnet.` : "Public indexers get busy sometimes. Try again in a few seconds."}
        </p>
      </div>
    </div>
  );
}

function useAiStory(r: Report) {
  return useQuery({
    queryKey: ["ai-story", r.facts.address],
    staleTime: Infinity,
    retry: false,
    queryFn: async () => {
      const res = await fetch("/api/story", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ facts: r.facts, events: r.events.slice(0, 40).map((e) => e.text), holdings: r.holdings.slice(0, 8), counterparties: r.counterparties, risky: r.risky.map((x) => x.text) }),
      });
      if (res.status !== 200) return null;
      const body = (await res.json()) as { story?: string[] };
      return body.story?.length ? body.story : null;
    },
  });
}

function Result({ r }: { r: Report }) {
  const f = r.facts;
  const ai = useAiStory(r);
  const story = ai.data ?? r.story;
  const [showAll, setShowAll] = React.useState(false);

  const stats = [
    { k: "Net worth", v: usd(f.netWorth), sub: "ETH + priced tokens" },
    { k: "ETH balance", v: `${fmt(f.balance, 3)} ETH`, sub: usd(f.balanceUsd) },
    { k: "Moves read", v: `${f.events}${f.more ? "+" : ""}`, sub: f.first ? `since ${new Date(f.first).toLocaleDateString("en-GB", { month: "short", year: "numeric" })}` : "—" },
    { k: "Gas spent", v: `${fmt(f.gasEth)} ETH`, sub: usd(f.gasUsd) },
    { k: "Failed", v: String(f.failed), sub: `${f.approvals} approval${f.approvals === 1 ? "" : "s"}` },
    { k: "Last active", v: f.last ? ago(f.last) : "never", sub: f.ageDays ? `${f.ageDays} days of history` : "" },
  ];

  return (
    <div>
      {/* identity */}
      <div className="flex flex-wrap items-center gap-5 border-b px-4 py-6 sm:px-8">
        <Identicon address={f.address} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-2xl font-semibold">{f.ens || f.name || short(f.address)}</p>
            <span className="label bg-ink px-2 py-1 text-white">{f.persona}</span>
            {f.isContract ? <span className="label border px-2 py-1">Contract</span> : null}
          </div>
          <CopyAddress address={f.address} full={false} className="mt-1" />
        </div>
        <HealthRing value={f.health} />
        <a href={`${EXPLORER}/address/${f.address}`} target="_blank" rel="noopener noreferrer" className="label flex items-center gap-1.5 border px-3 py-2 hover:border-orange hover:text-orange">
          Etherscan <ExternalLink className="size-3" />
        </a>
      </div>

      {/* stats */}
      <div className="grid grid-cols-2 border-b md:grid-cols-3 xl:grid-cols-6">
        {stats.map((s, i) => (
          <motion.div
            key={s.k}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            className={cn("border-b p-5 xl:border-b-0", i % 2 === 0 && "border-r", "md:border-r", (i + 1) % 3 === 0 && "md:border-r-0 xl:border-r", i === 5 && "xl:border-r-0")}
          >
            <p className="label text-muted-foreground">{s.k}</p>
            <p className="num mt-3 truncate text-[22px] font-semibold tracking-tight">{s.v}</p>
            <p className="mt-1 truncate font-mono text-xs text-muted-foreground">{s.sub}</p>
          </motion.div>
        ))}
      </div>

      {/* story + risk */}
      <div className="grid border-b lg:grid-cols-[1.4fr_1fr]">
        <div className="relative border-b p-6 sm:p-8 lg:border-r lg:border-b-0">
          <span className="absolute top-0 left-0 h-full w-1 bg-orange" />
          <div className="flex items-center gap-3">
            <Tag>Owl&apos;s read</Tag>
            {ai.data ? (
              <span className="label flex items-center gap-1 text-orange"><Sparkles className="size-3" /> AI</span>
            ) : ai.isLoading ? (
              <span className="label animate-pulse text-muted-foreground">thinking…</span>
            ) : null}
          </div>
          <div className="mt-6 grid gap-3 text-[17px] leading-relaxed">
            {story.map((s, i) => (
              <motion.p key={`${ai.data ? "ai" : "r"}-${i}`} initial={{ opacity: 0, x: -8, filter: "blur(4px)" }} animate={{ opacity: 1, x: 0, filter: "blur(0px)" }} transition={{ delay: 0.15 + i * 0.12 }}>
                {s}
              </motion.p>
            ))}
          </div>
        </div>
        <div className="p-6 sm:p-8">
          <Tag>Risk flags</Tag>
          {r.risky.length ? (
            <ul className="mt-6 grid gap-2">
              {r.risky.slice(0, 6).map((x, i) => (
                <li key={i} className="flex gap-3 border border-orange/40 bg-orange-soft/60 p-3 text-sm">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0 text-orange" />
                  <span>
                    {x.text}
                    {x.hash ? (
                      <a href={`${EXPLORER}/tx/${x.hash}`} target="_blank" rel="noopener noreferrer" className="ml-1 underline underline-offset-2">
                        View
                      </a>
                    ) : null}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
              <CheckCircle2 className="size-4 text-up" /> Nothing risky in the moves Owl read.
            </p>
          )}
          {f.unlimited ? (
            <a href={`https://revoke.cash/address/${f.address}?chainId=1`} target="_blank" rel="noopener noreferrer" className="label mt-4 inline-flex items-center gap-1.5 border px-3 py-2 hover:border-orange hover:text-orange">
              Review approvals on Revoke <ExternalLink className="size-3" />
            </a>
          ) : null}
        </div>
      </div>

      {/* charts */}
      <div className="grid border-b lg:grid-cols-2">
        <Panel title="ETH balance" note="daily, from the chain" className="lg:border-r">
          {r.balanceSeries.length > 1 ? <AreaChart data={r.balanceSeries} /> : <EmptyChart text="Not enough balance history yet." />}
        </Panel>
        <Panel title="Money in / out" note="ETH per week · green in · orange out">
          {r.flow.length > 1 ? <FlowChart data={r.flow} /> : <EmptyChart text="Not enough ETH movement to chart." />}
        </Panel>
      </div>
      <div className="grid border-b lg:grid-cols-[1.3fr_1fr]">
        <div className="border-b p-5 sm:p-6 lg:border-r lg:border-b-0">
          <div className="mb-4 flex items-center justify-between">
            <p className="label">Activity · last 26 weeks</p>
            <p className="label text-muted-foreground">{r.activity.reduce((a, d) => a + d.count, 0)} moves</p>
          </div>
          <Heatmap data={r.activity} />
        </div>
        <div className="p-5 sm:p-6">
          <p className="label mb-4">Holdings</p>
          <Holdings r={r} />
        </div>
      </div>

      {/* timeline + counterparties */}
      <div className="grid lg:grid-cols-[1.6fr_1fr]">
        <div className="border-b lg:border-r lg:border-b-0">
          <div className="flex items-center justify-between border-b px-5 py-3">
            <p className="label">Every move, decoded</p>
            <p className="label text-muted-foreground">{r.events.length} total</p>
          </div>
          <ul>
            {(showAll ? r.events : r.events.slice(0, 14)).map((e, i) => {
              const k = KIND[e.kind];
              return (
                <motion.li
                  key={e.hash + i}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: Math.min(i, 14) * 0.03 }}
                  className={cn("grid grid-cols-[84px_1fr_auto] items-center gap-3 border-b px-5 py-3 text-sm hover:bg-white", e.risky && "bg-orange-soft/40")}
                >
                  <span className={cn("label flex w-fit items-center gap-1 px-1.5 py-1 text-[10px]", k.cls)}>
                    <k.icon className="size-3" />
                    {k.label}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate">{e.text}</span>
                    {e.usd ? <span className="font-mono text-xs text-muted-foreground">≈ {usd(e.usd)}</span> : null}
                  </span>
                  <a href={`${EXPLORER}/tx/${e.hash}`} target="_blank" rel="noopener noreferrer" className="font-mono text-xs whitespace-nowrap text-muted-foreground hover:text-orange">
                    {ago(e.time)} ↗
                  </a>
                </motion.li>
              );
            })}
          </ul>
          {r.events.length > 14 ? (
            <button type="button" onClick={() => setShowAll((x) => !x)} className="label w-full px-5 py-4 text-left hover:bg-white hover:text-orange">
              {showAll ? "Show less" : `Show all ${r.events.length}`}
            </button>
          ) : null}
          {r.events.length === 0 ? <p className="px-5 py-8 text-sm text-muted-foreground">No moves found for this address.</p> : null}
        </div>
        <div>
          <p className="label border-b px-5 py-3">Talks to most</p>
          <ul>
            {r.counterparties.map((c) => (
              <li key={c.address} className="flex items-center gap-3 border-b px-5 py-3 text-sm">
                <Identicon address={c.address} className="size-8 p-0.5" />
                <Link href={`/app?address=${c.address}`} className="min-w-0 flex-1 truncate hover:text-orange">
                  {c.label}
                  {c.scam ? <span className="label ml-2 text-destructive">scam</span> : null}
                </Link>
                <span className="num font-mono text-xs text-muted-foreground">{c.n}×</span>
              </li>
            ))}
            {r.counterparties.length === 0 ? <li className="px-5 py-8 text-sm text-muted-foreground">No counterparties yet.</li> : null}
          </ul>
          <div className="p-5">
            <p className="text-xs text-muted-foreground">
              Owl reads the latest transactions and token transfers from public indexers. Very active wallets show their most recent history. Prices come from the indexer and can be missing for small tokens.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Panel({ title, note, children, className }: { title: string; note?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("border-b p-5 sm:p-6 lg:border-b-0", className)}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="label">{title}</p>
        {note ? <p className="label truncate text-muted-foreground">{note}</p> : null}
      </div>
      <div className="h-[240px]">{children}</div>
    </div>
  );
}

function EmptyChart({ text }: { text: string }) {
  return <div className="hatch grid h-full place-items-center text-sm text-muted-foreground"><span className="bg-background px-3 py-1">{text}</span></div>;
}

function Holdings({ r }: { r: Report }) {
  const top = r.holdings.slice(0, 7);
  const max = Math.max(1, ...top.map((h) => h.usd));
  if (!top.length) return <p className="text-sm text-muted-foreground">No ERC-20 tokens held.</p>;
  return (
    <ul className="grid gap-2.5">
      {top.map((h, i) => (
        <li key={h.address} className="grid grid-cols-[80px_1fr_80px] items-center gap-3 text-sm">
          <Link href={`/token?address=${h.address}`} className="truncate font-medium hover:text-orange" title={h.name}>
            {h.symbol}
          </Link>
          <span className="h-3 bg-secondary">
            <motion.span className={cn("block h-full", h.scam ? "bg-destructive" : "bg-orange")} initial={{ width: 0 }} animate={{ width: h.priced ? `${Math.max(3, (h.usd / max) * 100)}%` : "3%" }} transition={{ delay: 0.2 + i * 0.06, duration: 0.7 }} />
          </span>
          <span className="num truncate text-right font-mono text-xs">{h.priced ? usd(h.usd) : `${fmt(h.amount)}`}</span>
        </li>
      ))}
      {r.holdings.length > top.length ? <li className="label text-muted-foreground">+{r.holdings.length - top.length} more</li> : null}
    </ul>
  );
}

/** Pixel ring health score: 100 is clean, lower means more risk flags. */
function HealthRing({ value }: { value: number }) {
  const n = 28;
  const on = Math.round((value / 100) * n);
  return (
    <div className="relative grid size-20 place-items-center" title={`Health ${value}/100`}>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 - Math.PI / 2;
        return (
          <motion.span
            key={i}
            className={cn("absolute size-1.5", i < on ? (value > 70 ? "bg-up" : value > 40 ? "bg-orange" : "bg-destructive") : "bg-secondary")}
            style={{ left: `calc(50% + ${Math.cos(a) * 34}px - 3px)`, top: `calc(50% + ${Math.sin(a) * 34}px - 3px)` }}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.02 }}
          />
        );
      })}
      <span className="text-center">
        <span className="pixel block text-xl leading-none">{value}</span>
        <span className="label text-[9px] text-muted-foreground">health</span>
      </span>
    </div>
  );
}
