// Thin client for the public Blockscout API (Ethereum mainnet). Read-only, no key.
export const BLOCKSCOUT = "https://eth.blockscout.com/api/v2";
export const EXPLORER = "https://etherscan.io";

export type BsAddressRef = {
  hash: string;
  name?: string | null;
  ens_domain_name?: string | null;
  is_contract?: boolean;
  is_scam?: boolean;
  is_verified?: boolean;
  metadata?: { tags?: { name: string; tagType?: string }[] } | null;
};

export type BsAddress = {
  hash: string;
  coin_balance: string | null;
  exchange_rate: string | null;
  ens_domain_name: string | null;
  is_contract: boolean;
  is_scam?: boolean;
  is_verified?: boolean;
  name: string | null;
  creation_transaction_hash?: string | null;
  creator_address_hash?: string | null;
  metadata?: BsAddressRef["metadata"];
  token?: { name: string; symbol: string; type: string } | null;
};

export type BsTx = {
  hash: string;
  timestamp: string;
  from: BsAddressRef;
  to: BsAddressRef | null;
  value: string;
  fee: { value: string } | null;
  status: "ok" | "error" | null;
  result: string;
  revert_reason: string | null;
  method: string | null;
  raw_input: string;
  created_contract: BsAddressRef | null;
  transaction_types: string[];
  exchange_rate: string | null;
};

export type BsToken = {
  address_hash: string;
  name: string | null;
  symbol: string | null;
  decimals: string | null;
  type: string;
  exchange_rate: string | null;
  holders_count?: string | null;
  total_supply?: string | null;
  icon_url?: string | null;
  reputation?: string | null;
};

export type BsTokenTransfer = {
  transaction_hash: string;
  timestamp: string;
  from: BsAddressRef;
  to: BsAddressRef;
  token: BsToken;
  token_type: string;
  total: { value?: string; decimals?: string | null; token_id?: string } | null;
  method: string | null;
  type: string;
};

export type BsHolding = { token: BsToken; value: string };

type Page<T> = { items: T[]; next_page_params: Record<string, string | number> | null };

async function get<T>(path: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(`${BLOCKSCOUT}${path}`, { signal, headers: { accept: "application/json" } });
  if (res.status === 404) throw new NotFound();
  if (!res.ok) throw new Error(`Indexer error ${res.status}`);
  return res.json() as Promise<T>;
}

export class NotFound extends Error {
  constructor() {
    super("Not found");
  }
}

async function pages<T>(path: string, max: number, signal?: AbortSignal) {
  const items: T[] = [];
  let params: Page<T>["next_page_params"] = null;
  let more = false;
  for (let i = 0; i < max; i++) {
    const qs: string = params ? (path.includes("?") ? "&" : "?") + new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)])) : "";
    const page: Page<T> = await get<Page<T>>(path + qs, signal);
    items.push(...page.items);
    params = page.next_page_params;
    more = Boolean(params);
    if (!params) break;
  }
  return { items, more };
}

/** Resolves an ENS name (or anything Blockscout can search) to an address. */
export async function resolve(query: string, signal?: AbortSignal): Promise<string | null> {
  const q = query.trim();
  if (/^0x[0-9a-fA-F]{40}$/.test(q)) return q;
  const res = await get<{ items: { type: string; address?: string; address_hash?: string; ens_info?: { name: string } }[] }>(
    `/search?q=${encodeURIComponent(q)}`,
    signal,
  );
  const hit = res.items.find((i) => i.type === "ens_domain" && i.ens_info?.name?.toLowerCase() === q.toLowerCase()) ?? res.items.find((i) => i.type === "ens_domain");
  return hit?.address ?? hit?.address_hash ?? null;
}

export async function fetchWallet(address: string, signal?: AbortSignal) {
  const [info, txs, transfers, holdings, history] = await Promise.all([
    get<BsAddress>(`/addresses/${address}`, signal),
    pages<BsTx>(`/addresses/${address}/transactions`, 3, signal),
    pages<BsTokenTransfer>(`/addresses/${address}/token-transfers`, 2, signal),
    get<{ items: BsHolding[] }>(`/addresses/${address}/tokens?type=ERC-20`, signal).catch(() => ({ items: [] as BsHolding[] })),
    get<{ items: { date: string; value: string }[] }>(`/addresses/${address}/coin-balance-history-by-day`, signal).catch(() => ({ items: [] })),
  ]);
  return { info, txs: txs.items, txsMore: txs.more, transfers: transfers.items, transfersMore: transfers.more, holdings: holdings.items, history: history.items };
}

export type WalletData = Awaited<ReturnType<typeof fetchWallet>>;

export async function fetchTokenInfo(address: string, signal?: AbortSignal) {
  return get<BsToken & { holders_count: string | null }>(`/tokens/${address}`, signal);
}

export async function fetchTokenHolders(address: string, signal?: AbortSignal) {
  return get<{ items: { address: BsAddressRef; value: string }[] }>(`/tokens/${address}/holders`, signal);
}
