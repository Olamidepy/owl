import type { BsAddressRef, BsTokenTransfer, BsTx, WalletData } from "@/lib/owl/blockscout";

// Turns raw Blockscout data into a report: facts, decoded events, chart series and a story.

const MAX_UINT_HEX = "f".repeat(64);
const APPROVE = "0x095ea7b3";
const SET_APPROVAL_FOR_ALL = "0xa22cb465";

export const short = (a?: string | null) => (a ? `${a.slice(0, 6)}…${a.slice(-4)}` : "unknown");

export function label(ref?: BsAddressRef | null) {
  if (!ref) return "a new contract";
  const tag = ref.metadata?.tags?.find((t) => t.tagType === "name")?.name;
  return ref.ens_domain_name || tag || ref.name || short(ref.hash);
}

const toNum = (raw: string | null | undefined, decimals = 18) => {
  if (!raw) return 0;
  const d = Number(decimals) || 0;
  // Keep precision for big values by splitting the string.
  const s = raw.padStart(d + 1, "0");
  return Number(`${s.slice(0, s.length - d)}.${s.slice(s.length - d, s.length - d + 8) || "0"}`);
};
export const eth = (wei: string | null | undefined) => toNum(wei, 18);

export function fmt(n: number, max = 4) {
  if (!Number.isFinite(n)) return "0";
  const a = Math.abs(n);
  if (a >= 1e9) return `${(n / 1e9).toFixed(2)}B`;
  if (a >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
  if (a >= 1e4) return `${(n / 1e3).toFixed(1)}K`;
  if (a >= 1) return n.toLocaleString("en-US", { maximumFractionDigits: 2 });
  if (a === 0) return "0";
  return n.toLocaleString("en-US", { maximumSignificantDigits: max });
}
export const usd = (n: number) =>
  n >= 1 || n === 0 ? `$${n.toLocaleString("en-US", { maximumFractionDigits: n >= 1000 ? 0 : 2 })}` : `$${n.toPrecision(2)}`;

export type EventKind = "buy" | "sell" | "swap" | "send" | "receive" | "approve" | "deploy" | "fail" | "call";

export type OwlEvent = {
  hash: string;
  time: number;
  kind: EventKind;
  text: string;
  usd?: number;
  risky?: boolean;
};

export type Report = ReturnType<typeof analyze>;

export function analyze(address: string, d: WalletData) {
  const me = address.toLowerCase();
  const price = Number(d.info.exchange_rate || 0);
  const balance = eth(d.info.coin_balance);
  const isMe = (r?: BsAddressRef | null) => r?.hash?.toLowerCase() === me;

  // ── group token transfers by transaction
  const byTx = new Map<string, BsTokenTransfer[]>();
  for (const t of d.transfers) {
    if (!byTx.has(t.transaction_hash)) byTx.set(t.transaction_hash, []);
    byTx.get(t.transaction_hash)!.push(t);
  }
  const txByHash = new Map(d.txs.map((t) => [t.hash, t]));
  const hashes = new Set<string>([...d.txs.map((t) => t.hash), ...byTx.keys()]);

  const amountOf = (t: BsTokenTransfer) => {
    if (t.token_type !== "ERC-20") return { n: 1, s: `${t.token.symbol || "NFT"} #${short(t.total?.token_id || "")}` };
    const n = toNum(t.total?.value, Number(t.total?.decimals ?? t.token.decimals ?? 18));
    return { n, s: `${fmt(n)} ${t.token.symbol || "tokens"}` };
  };
  const tokenUsd = (t: BsTokenTransfer) => {
    const r = Number(t.token.exchange_rate || 0);
    return r ? amountOf(t).n * r : 0;
  };

  const events: OwlEvent[] = [];
  let gasEth = 0, failed = 0, ethIn = 0, ethOut = 0, buys = 0, sells = 0, swaps = 0, approvals = 0, unlimited = 0, deploys = 0;
  const risky: { text: string; hash: string }[] = [];
  const counter = new Map<string, { ref: BsAddressRef; n: number }>();
  const touch = (r?: BsAddressRef | null) => {
    if (!r || isMe(r)) return;
    const k = r.hash.toLowerCase();
    counter.set(k, { ref: r, n: (counter.get(k)?.n ?? 0) + 1 });
    if (r.is_scam) risky.push({ text: `Interacted with ${label(r)}, which indexers flag as a scam.`, hash: "" });
  };

  for (const hash of hashes) {
    const tx = txByHash.get(hash);
    const tts = byTx.get(hash) ?? [];
    const time = Date.parse(tx?.timestamp ?? tts[0]?.timestamp ?? "") || 0;
    const fromMe = tx ? isMe(tx.from) : false;
    const value = tx ? eth(tx.value) : 0;

    if (tx && fromMe) gasEth += eth(tx.fee?.value);
    if (tx) {
      if (fromMe) ethOut += value;
      else if (isMe(tx.to)) ethIn += value;
      touch(fromMe ? tx.to : tx.from);
    }
    tts.forEach((t) => touch(isMe(t.from) ? t.to : t.from));

    const push = (kind: EventKind, text: string, extra: Partial<OwlEvent> = {}) => events.push({ hash, time, kind, text, ...extra });

    if (tx && tx.status === "error") {
      failed++;
      push("fail", `Failed ${tx.method ? `"${tx.method}"` : "transaction"}${tx.to ? ` on ${label(tx.to)}` : ""}${tx.revert_reason ? `: ${String(tx.revert_reason).slice(0, 60)}` : ""}.`, { risky: false });
      continue;
    }
    if (tx?.created_contract) {
      deploys++;
      push("deploy", `Deployed a contract at ${short(tx.created_contract.hash)}.`);
      continue;
    }
    const sel = tx?.raw_input?.slice(0, 10).toLowerCase();
    if (tx && fromMe && (sel === APPROVE || sel === SET_APPROVAL_FOR_ALL)) {
      approvals++;
      const spender = "0x" + (tx.raw_input.slice(34, 74) || "");
      const amountHex = tx.raw_input.slice(74, 138).toLowerCase();
      const isAll = sel === SET_APPROVAL_FOR_ALL ? amountHex.endsWith("1") : amountHex === MAX_UINT_HEX || amountHex.startsWith("ffffffff");
      const what = tx.to ? label(tx.to) : "a token";
      if (isAll) unlimited++;
      const text = sel === SET_APPROVAL_FOR_ALL
        ? `${isAll ? "Gave" : "Removed"} ${short(spender)} access to all ${what} NFTs.`
        : isAll
          ? `Approved ${short(spender)} to spend unlimited ${what}.`
          : `Approved ${short(spender)} to spend some ${what}.`;
      push("approve", text, { risky: isAll });
      if (isAll) risky.push({ text: `Unlimited approval: ${short(spender)} can move all of this wallet's ${what}.`, hash });
      continue;
    }

    const tin = tts.filter((t) => isMe(t.to));
    const tout = tts.filter((t) => isMe(t.from));
    const via = tx?.to && !isMe(tx.to) ? ` on ${label(tx.to)}` : "";

    if (tin.length && (value > 0 && fromMe) && !tout.length) {
      buys++;
      push("buy", `Bought ${tin.map((t) => amountOf(t).s).join(" + ")} for ${fmt(value)} ETH${via}.`, { usd: value * price });
    } else if (tout.length && !tin.length && fromMe && tts.length && (tx?.transaction_types ?? []).includes("contract_call") && value === 0 && tout.some((t) => !isMe(t.to) && t.to.is_contract)) {
      // Selling for ETH arrives as an internal transfer, which Blockscout keeps outside token transfers.
      sells++;
      push("sell", `Sold ${tout.map((t) => amountOf(t).s).join(" + ")}${via}.`, { usd: tout.reduce((a, t) => a + tokenUsd(t), 0) });
    } else if (tin.length && tout.length) {
      swaps++;
      push("swap", `Swapped ${tout.map((t) => amountOf(t).s).join(" + ")} for ${tin.map((t) => amountOf(t).s).join(" + ")}${via}.`, { usd: tin.reduce((a, t) => a + tokenUsd(t), 0) });
    } else if (tin.length && !fromMe) {
      push("receive", `Received ${tin.map((t) => amountOf(t).s).join(" + ")} from ${label(tin[0].from)}.`, { usd: tin.reduce((a, t) => a + tokenUsd(t), 0) });
    } else if (tout.length) {
      push("send", `Sent ${tout.map((t) => amountOf(t).s).join(" + ")} to ${label(tout[0].to)}.`, { usd: tout.reduce((a, t) => a + tokenUsd(t), 0) });
    } else if (tin.length) {
      push("receive", `Received ${tin.map((t) => amountOf(t).s).join(" + ")}${via}.`, { usd: tin.reduce((a, t) => a + tokenUsd(t), 0) });
    } else if (tx && value > 0 && fromMe) {
      push("send", `Sent ${fmt(value)} ETH to ${label(tx.to)}.`, { usd: value * price });
    } else if (tx && value > 0) {
      push("receive", `Received ${fmt(value)} ETH from ${label(tx.from)}.`, { usd: value * price });
    } else if (tx) {
      push("call", fromMe ? `Called ${tx.method ? `"${tx.method}"` : "a function"} on ${label(tx.to)}.` : `${label(tx.from)} called ${tx.method ? `"${tx.method}"` : "this address"}.`);
    }
  }

  events.sort((a, b) => b.time - a.time);
  const times = events.map((e) => e.time).filter(Boolean);
  const first = times.length ? Math.min(...times) : 0;
  const last = times.length ? Math.max(...times) : 0;

  // ── activity per day (heatmap) and ETH flow per week
  const day = (t: number) => new Date(t).toISOString().slice(0, 10);
  const activity = new Map<string, number>();
  events.forEach((e) => e.time && activity.set(day(e.time), (activity.get(day(e.time)) ?? 0) + 1));
  const flow = new Map<string, { in: number; out: number }>();
  for (const tx of d.txs) {
    const t = Date.parse(tx.timestamp);
    if (!t) continue;
    const wk = new Date(t - ((new Date(t).getUTCDay() + 6) % 7) * 864e5).toISOString().slice(0, 10);
    const f = flow.get(wk) ?? { in: 0, out: 0 };
    const v = eth(tx.value);
    if (isMe(tx.from)) f.out += v;
    else if (isMe(tx.to)) f.in += v;
    flow.set(wk, f);
  }

  // ── holdings
  const holdings = d.holdings
    .map((h) => {
      const amount = toNum(h.value, Number(h.token.decimals ?? 18));
      const rate = Number(h.token.exchange_rate || 0);
      return { address: h.token.address_hash, symbol: h.token.symbol || "?", name: h.token.name || "Unknown", amount, usd: amount * rate, priced: rate > 0, scam: h.token.reputation === "scam" };
    })
    .filter((h) => h.amount > 0)
    .sort((a, b) => b.usd - a.usd || b.amount - a.amount);
  const holdingsUsd = holdings.reduce((a, h) => a + h.usd, 0);

  const counterparties = [...counter.values()].sort((a, b) => b.n - a.n).slice(0, 6).map((c) => ({ address: c.ref.hash, label: label(c.ref), n: c.n, contract: Boolean(c.ref.is_contract), scam: Boolean(c.ref.is_scam) }));

  const balanceSeries = d.history
    .map((p) => ({ time: p.date, value: eth(p.value) }))
    .sort((a, b) => a.time.localeCompare(b.time));

  // ── persona + score
  const n = events.length;
  const trades = buys + sells + swaps;
  const ageDays = first ? Math.max(1, Math.round((Date.now() - first) / 864e5)) : 0;
  const idleDays = last ? Math.round((Date.now() - last) / 864e5) : 0;
  let persona = "Explorer";
  if (d.info.is_contract) persona = "Smart contract";
  else if (n === 0) persona = "Untouched";
  else if (idleDays > 180) persona = "Sleeping";
  else if (deploys > 0) persona = "Builder";
  else if (trades >= Math.max(3, n * 0.4)) persona = "Trader";
  else if (ageDays < 14) persona = "Fresh wallet";
  else if (holdings.length >= 5 && trades < 3) persona = "Collector";

  let riskScore = 0;
  riskScore += Math.min(40, unlimited * 15);
  riskScore += Math.min(20, failed * 4);
  riskScore += Math.min(30, counterparties.filter((c) => c.scam).length * 15 + holdings.filter((h) => h.scam).length * 5);
  riskScore = Math.min(100, riskScore);
  const health = 100 - riskScore;

  const facts = {
    address: d.info.hash,
    ens: d.info.ens_domain_name,
    name: d.info.name,
    isContract: d.info.is_contract,
    balance,
    balanceUsd: balance * price,
    price,
    tokenUsd: holdingsUsd,
    netWorth: balance * price + holdingsUsd,
    events: n,
    more: d.txsMore || d.transfersMore,
    first, last, ageDays, idleDays,
    gasEth, gasUsd: gasEth * price,
    failed, ethIn, ethOut, buys, sells, swaps, approvals, unlimited, deploys,
    persona, health,
  };

  return {
    facts,
    events,
    risky,
    holdings,
    counterparties,
    balanceSeries,
    activity: [...activity.entries()].map(([date, count]) => ({ date, count })),
    flow: [...flow.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([week, f]) => ({ week, ...f })),
    story: story({ facts, holdings, counterparties, activity }),
  };
}

type Facts = {
  ens: string | null; name: string | null; isContract: boolean; balance: number; balanceUsd: number; netWorth: number;
  events: number; more: boolean; first: number; idleDays: number; persona: string; gasEth: number; gasUsd: number;
  failed: number; buys: number; sells: number; swaps: number; unlimited: number;
};

function story({
  facts: f,
  holdings,
  counterparties,
  activity,
}: {
  facts: Facts;
  holdings: { symbol: string; usd: number; priced: boolean }[];
  counterparties: { label: string; n: number }[];
  activity: Map<string, number>;
}): string[] {
  const s: string[] = [];
  const who = f.ens || f.name || "This wallet";
  if (f.isContract) s.push(`${who} is a smart contract, not a person. It holds ${fmt(f.balance)} ETH (${usd(f.balanceUsd)}).`);
  else if (f.events === 0) {
    s.push(`${who} has no recorded activity yet. It holds ${fmt(f.balance)} ETH (${usd(f.balanceUsd)}).`);
    return s;
  } else {
    const priced = holdings.filter((h) => h.priced && h.usd >= 1);
    s.push(
      `${who} is worth about ${usd(f.netWorth)}: ${fmt(f.balance)} ETH${priced.length ? ` plus ${priced.length} priced token${priced.length > 1 ? "s" : ""}${priced[0] ? `, led by ${priced[0].symbol}` : ""}` : ""}.`,
    );
  }

  const window = f.first ? new Date(f.first).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "";
  const trades = f.buys + f.sells + f.swaps;
  if (trades) {
    s.push(
      `In the ${f.events}${f.more ? " most recent" : ""} moves Owl read${window ? ` (since ${window})` : ""}, it reads like a ${f.persona.toLowerCase()}: ${[
        f.buys && `${f.buys} buy${f.buys > 1 ? "s" : ""}`,
        f.sells && `${f.sells} sell${f.sells > 1 ? "s" : ""}`,
        f.swaps && `${f.swaps} swap${f.swaps > 1 ? "s" : ""}`,
      ]
        .filter(Boolean)
        .join(", ")}.`,
    );
  } else if (f.events) {
    s.push(`Owl read ${f.events}${f.more ? " recent" : ""} moves${window ? ` since ${window}` : ""}. Most are transfers and contract calls rather than trades.`);
  }

  if (counterparties[0]) s.push(`It talks to ${counterparties[0].label} most often (${counterparties[0].n} times)${counterparties[1] ? `, then ${counterparties[1].label}` : ""}.`);
  if (f.gasEth > 0) s.push(`It has paid ${fmt(f.gasEth)} ETH (${usd(f.gasUsd)}) in gas${f.failed ? ` and ${f.failed} transaction${f.failed > 1 ? "s" : ""} failed` : ""}.`);

  const busiest = [...activity.entries()].sort((a, b) => b[1] - a[1])[0];
  if (busiest && busiest[1] > 1) s.push(`Its busiest day was ${new Date(busiest[0]).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}, with ${busiest[1]} moves.`);
  if (f.idleDays > 30) s.push(`It has been quiet for ${f.idleDays} days.`);
  if (f.unlimited) s.push(`Watch out: ${f.unlimited} unlimited approval${f.unlimited > 1 ? "s" : ""} on record. Check and revoke what you no longer use.`);
  return s;
}
