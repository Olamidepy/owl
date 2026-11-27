# Owl

The interpretive layer for onchain activity. Owl is an AI agent that reads any Ethereum wallet or token and explains it in plain English.

## Pages

| Route | What it does |
|---|---|
| `/` | Landing: live Ethereum ticker, live decoded transaction feed, how it works, $OWL, FAQ |
| `/app?address=` | Wallet explainer: story, risk flags, ETH balance chart, money in/out, 26-week activity heatmap, holdings, every move decoded, counterparties |
| `/token?address=` | DEX-style terminal for any Ethereum token: candles (1m to 1D), price, liquidity, FDV, buys vs sells, trades, top holders, Owl's read. Without an address it shows trending pools |
| `/trade` | $OWL terminal with the swap card. Shows a pre-launch view until the token address is set |

All chain data is read in the browser from public, keyless APIs: Blockscout (wallets, holders) and GeckoTerminal (pools, candles, trades).

## Run

```bash
npm install
npm run dev
```

## Environment

Copy `.env.example` to `.env.local` (or set these in Vercel). Everything is optional.

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_APP_URL` | Site URL, e.g. `https://owl.xyz` |
| `NEXT_PUBLIC_X_URL`, `NEXT_PUBLIC_X_HANDLE` | Your X account |
| `ANTHROPIC_API_KEY` | Turns on the AI-written wallet story. Without it Owl uses its built-in story |
| `NEXT_PUBLIC_OWL_TOKEN_ADDRESS`, `NEXT_PUBLIC_OWL_HOOK_ADDRESS`, `NEXT_PUBLIC_OWL_POOL_ID` | Set after launch: the trade page goes live |
| `NEXT_PUBLIC_CREATOR_FEE` | Creator fee in percent (default 4.7) |
| `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` | WalletConnect for the wallet button |
