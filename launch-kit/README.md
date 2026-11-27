# Owl launch kit (Ubuntu)

Builds and submits the Owl ($OWL) Custom Launch request with Programmable's own launch package
(`programmable-launch-v4.4.3`). Nothing here signs or sends a transaction. Your wallet signs on
programmable.market after review.

| Setting | Value |
|---|---|
| Token | Owl (OWL), 1,000,000,000 supply |
| Launch / dev wallet | `0xE10fE8B6713d21135d3cd152b8FDfDBEb6bce7CB` |
| Fees | 4.7% creator + 0.3% Programmable, on buys and sells, fixed forever |
| First buy | about $2 of ETH |
| Opening FDV | about $17,000 (Programmable floor $15,000) |
| Protection | 99% opening fee over 30s, 2% wallet cap for 5 minutes, liquidity locked |
| Links | owlxyz.site, x.com/Owldevv, image owlxyz.site/token.png |

## Before you run

1. The website must be live at **www.owlxyz.site**: the script downloads
   `https://www.owlxyz.site/token.png` and binds those exact bytes.
2. Fund the dev wallet with about **0.005 ETH** (first buy + gas).
3. Have an Alchemy **HTTPS URL** (`https://eth-mainnet.g.alchemy.com/v2/…`, not just the key) and your Programmable API key.

## Run (one line at a time)

```bash
git clone https://github.com/Olamidepy/owl ~/owl      # or: cd ~/owl && git pull
read -rs ETH_RPC_URL && export ETH_RPC_URL                # paste the Alchemy HTTPS URL, Enter
read -rs PROGRAMMABLE_API_KEY && export PROGRAMMABLE_API_KEY   # paste the key, Enter
bash ~/owl/launch-kit/launch.sh
```

`launch.sh` installs the launch package, builds a draft, publishes the exact contract sources to the
public repo `github.com/Olamidepy/owl-launch` (created if missing), builds again bound to that commit,
runs Programmable's preflight and asks before submitting. Type `yes` only if it shows `deployable: true`.
Keep `owl-launch` public until review is done.

If the preflight returns HTTP 503, Programmable is busy: wait a minute and run only
`bash ~/owl/launch-kit/submit.sh`.

## After submitting

```bash
bash ~/owl/launch-kit/status.sh --watch
```

Sign on programmable.market with the dev wallet as soon as it shows a signing link. The window is
24 hours from approval and can't be extended, so submit when you'll be around the next day.
