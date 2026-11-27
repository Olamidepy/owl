// Public GeckoTerminal API for pool candles, stats and trades. Read-only, no key.
export const GECKO = "https://api.geckoterminal.com/api/v2";

export type Window = "m5" | "h1" | "h6" | "h24";

export type Pool = {
  address: string;
  name: string;
  priceUsd: number;
  priceNative: number;
  fdv: number;
  marketCap: number | null;
  liquidity: number;
  createdAt: string;
  change: Record<Window, number>;
  volume: Record<Window, number>;
  txns: Record<Window, { buys: number; sells: number; buyers: number; sellers: number }>;
  dex: string;
};

export type Candle = { time: number; open: number; high: number; low: number; close: number; volume: number };
export type Trade = { hash: string; time: number; kind: "buy" | "sell"; usd: number; tokenAmount: number; ethAmount: number; price: number; trader: string };

async function get<T>(path: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(`${GECKO}${path}`, { signal, headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`GeckoTerminal ${res.status}`);
  return res.json() as Promise<T>;
}

type RawPool = {
  attributes: Record<string, any>;
  relationships?: { dex?: { data?: { id: string } }; base_token?: { data?: { id: string } } };
};

const toPool = (p: RawPool): Pool => {
  const a = p.attributes;
  const w = (o: Record<string, string> | undefined) => ({ m5: Number(o?.m5 ?? 0), h1: Number(o?.h1 ?? 0), h6: Number(o?.h6 ?? 0), h24: Number(o?.h24 ?? 0) });
  const t = (k: Window) => a.transactions?.[k] ?? { buys: 0, sells: 0, buyers: 0, sellers: 0 };
  return {
    address: a.address,
    name: a.name,
    priceUsd: Number(a.base_token_price_usd ?? 0),
    priceNative: Number(a.base_token_price_native_currency ?? 0),
    fdv: Number(a.fdv_usd ?? 0),
    marketCap: a.market_cap_usd ? Number(a.market_cap_usd) : null,
    liquidity: Number(a.reserve_in_usd ?? 0),
    createdAt: a.pool_created_at,
    change: w(a.price_change_percentage),
    volume: w(a.volume_usd),
    txns: { m5: t("m5"), h1: t("h1"), h6: t("h6"), h24: t("h24") },
    dex: p.relationships?.dex?.data?.id ?? "",
  };
};

/** The most liquid pool for a token, where the token is the base asset. */
export async function topPool(token: string, signal?: AbortSignal): Promise<Pool | null> {
  const res = await get<{ data: RawPool[] }>(`/networks/eth/tokens/${token}/pools?page=1`, signal);
  const pools = res.data.filter((p) => p.relationships?.base_token?.data?.id?.toLowerCase() === `eth_${token.toLowerCase()}`);
  const pick = (pools.length ? pools : res.data).sort((a, b) => Number(b.attributes.reserve_in_usd ?? 0) - Number(a.attributes.reserve_in_usd ?? 0))[0];
  return pick ? toPool(pick) : null;
}

export async function pool(address: string, signal?: AbortSignal): Promise<Pool> {
  const res = await get<{ data: RawPool }>(`/networks/eth/pools/${address}`, signal);
  return toPool(res.data);
}

export const TIMEFRAMES = {
  "1m": { tf: "minute", agg: 1 },
  "5m": { tf: "minute", agg: 5 },
  "15m": { tf: "minute", agg: 15 },
  "1h": { tf: "hour", agg: 1 },
  "4h": { tf: "hour", agg: 4 },
  "1D": { tf: "day", agg: 1 },
} as const;
export type Timeframe = keyof typeof TIMEFRAMES;

export async function candles(poolAddress: string, frame: Timeframe, signal?: AbortSignal): Promise<Candle[]> {
  const { tf, agg } = TIMEFRAMES[frame];
  const res = await get<{ data: { attributes: { ohlcv_list: number[][] } } }>(
    `/networks/eth/pools/${poolAddress}/ohlcv/${tf}?aggregate=${agg}&limit=300&currency=usd`,
    signal,
  );
  return res.data.attributes.ohlcv_list
    .map(([time, open, high, low, close, volume]) => ({ time, open, high, low, close, volume }))
    .sort((a, b) => a.time - b.time);
}

export async function trades(poolAddress: string, token: string, signal?: AbortSignal): Promise<Trade[]> {
  const res = await get<{ data: { attributes: Record<string, string> }[] }>(`/networks/eth/pools/${poolAddress}/trades`, signal);
  const tk = token.toLowerCase();
  return res.data.map(({ attributes: a }) => {
    const buy = a.kind === "buy";
    const tokenAmount = Number(buy ? a.to_token_amount : a.from_token_amount);
    const ethAmount = Number(buy ? a.from_token_amount : a.to_token_amount);
    const tokenIsTo = a.to_token_address?.toLowerCase() === tk;
    return {
      hash: a.tx_hash,
      time: Date.parse(a.block_timestamp),
      kind: (tokenIsTo ? "buy" : "sell") as "buy" | "sell",
      usd: Number(a.volume_in_usd),
      tokenAmount,
      ethAmount,
      price: Number(buy ? a.price_to_in_usd : a.price_from_in_usd),
      trader: a.tx_from_address,
    };
  });
}
