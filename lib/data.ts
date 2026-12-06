import { isAddress, type Address } from "viem";

// All Owl copy and numbers in one place. Edit here, not in components.

const env = (v: string | undefined) => (v && v.trim() ? v.trim() : undefined);
const addr = (v: string | undefined) => {
  const a = env(v);
  return a && isAddress(a) ? (a as Address) : undefined;
};

export const SITE = {
  name: "Owl",
  tagline: "The interpretive layer for onchain activity.",
  description:
    "Owl is an AI agent that turns raw onchain activity into clear, verifiable insight. Paste any Ethereum wallet or token and read what it did, in plain English.",
  url: env(process.env.NEXT_PUBLIC_APP_URL) ?? "https://www.owlxyz.site",
  x: env(process.env.NEXT_PUBLIC_X_URL) ?? "https://x.com/Owldevv",
  xHandle: env(process.env.NEXT_PUBLIC_X_HANDLE) ?? "@Owldevv",
  /** Where $OWL trades. Owl itself still reads Ethereum wallets. */
  chain: "Robinhood Chain",
  launchpad: "Robinhood Chain",
  launchpadUrl: "https://robinhood.com/us/en/support/articles/robinhood-chain-mainnet/",
} as const;

/**
 * $OWL launches on Robinhood Chain. Addresses stay empty until the launch is final,
 * so the site never shows an address scammers could copy before then.
 */
const tokenAddress = addr(process.env.NEXT_PUBLIC_OWL_TOKEN_ADDRESS);

export const TOKEN = {
  address: tokenAddress,
  hook: addr(process.env.NEXT_PUBLIC_OWL_HOOK_ADDRESS),
  /** Uniswap v4 pool id (bytes32). Used for the live chart. */
  poolId: env(process.env.NEXT_PUBLIC_OWL_POOL_ID),
  symbol: "$OWL",
  unit: "OWL",
  supply: 1_000_000_000,
  decimals: 18,
  poolFee: Number(process.env.NEXT_PUBLIC_POOL_FEE || 0),
  tickSpacing: Number(process.env.NEXT_PUBLIC_POOL_TICK_SPACING || 60),
  protectionSeconds: 300,
  walletCapPct: 2,
  openingFeePct: 99,
  openingFeeSeconds: 30,
  minFdvUsd: 15_000,
  creatorFee: Number(process.env.NEXT_PUBLIC_CREATOR_FEE || 4.7),
  platformFee: 0.3,
  coinPage: env(process.env.NEXT_PUBLIC_OWL_COIN_URL),
  etherscan: tokenAddress ? `https://etherscan.io/token/${tokenAddress}` : undefined,
  dexscreener: tokenAddress ? `https://dexscreener.com/ethereum/${tokenAddress}` : undefined,
  uniswap: tokenAddress ? `https://app.uniswap.org/swap?chain=mainnet&inputCurrency=NATIVE&outputCurrency=${tokenAddress}` : undefined,
};

export const TOTAL_FEE = Math.round((TOKEN.creatorFee + TOKEN.platformFee) * 100) / 100;

export const NAV = [
  { href: "/app", label: "Explain" },
  { href: "/token", label: "Tokens" },
  { href: "/trade", label: "Trade" },
  { href: "/#how", label: "How it works" },
] as const;

/** Famous wallets to try. Public, well-known addresses only. */
export const EXAMPLES = [
  { label: "vitalik.eth", address: "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045" },
  { label: "Ethereum Foundation", address: "0xde0B295669a9FD93d5F28D9Ec85E40f4cb697BAe" },
  { label: "Uniswap Universal Router", address: "0x66a9893cC07D91D95644AEDD05D03f95e1dBA8Af" },
] as const;

export const PROBLEMS = [
  { n: "64", title: "Hex characters per hash", body: "Every transaction is a wall of hex." },
  { n: "1", title: "Click to approve forever", body: "Unlimited approvals hide in plain sight." },
  { n: "$0", title: "Explained by your wallet", body: "Pop-ups show data, not meaning." },
  { n: "0", title: "Stories in a block explorer", body: "You get rows. You need a narrative." },
] as const;

export const STEPS = [
  { n: "01", title: "Paste", body: "Any Ethereum wallet, ENS name or token. No connection, no signature." },
  { n: "02", title: "Read", body: "Owl pulls the full onchain history: transfers, swaps, approvals, gas, balances." },
  { n: "03", title: "Decode", body: "Every move is classified and scored: what happened, who with, and what it cost." },
  { n: "04", title: "Explain", body: "You get a plain-English story, charts and risk flags you can verify onchain." },
] as const;

export const FEATURES = [
  { tag: "STORY", title: "Wallet story", body: "A short narrative of what a wallet has been doing, written from its own transactions." },
  { tag: "FLOW", title: "Money in, money out", body: "ETH flows over time, gas burned, biggest moves and the counterparties behind them." },
  { tag: "RISK", title: "Risk flags", body: "Unlimited approvals, failed transactions, scam-tagged contacts and lookalike addresses." },
  { tag: "TOKEN", title: "Token terminal", body: "Live candles, liquidity, buys versus sells and recent trades for any Ethereum pool." },
  { tag: "TX", title: "Explain one transaction", body: "Paste a hash and get one sentence: what it did, and why it failed if it did." },
  { tag: "EXPORT", title: "Reports", body: "Shareable wallet cards and CSV exports for your records." },
] as const;

export const FAQ = [
  { q: "Is Owl safe to use?", a: "Owl only reads public blockchain data. It never asks you to connect, sign or approve anything to explain a wallet." },
  { q: "Where does the data come from?", a: "Directly from Ethereum, through public indexers (Blockscout for wallets, GeckoTerminal for pools). Every number links back to the chain." },
  { q: "Is this financial advice?", a: "No. Owl describes what happened onchain. It doesn't tell you what to buy or sell." },
  { q: "What is $OWL?", a: `The token behind Owl, launching on ${SITE.launchpad}. Holders unlock unlimited wallets, instant alerts and exports.` },
  { q: "Which chains?", a: "Ethereum mainnet first. More chains follow once the Ethereum experience is right." },
] as const;
