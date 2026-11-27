import type { Metadata } from "next";
import Link from "next/link";
import { CircleAlert } from "lucide-react";

import { Tag } from "@/components/owl/frame";
import { PixelField } from "@/components/owl/pixel-field";
import { TerminalTitle, TokenTerminal } from "@/components/owl/token-terminal";
import { Swap } from "@/components/site/swap";
import { Button } from "@/components/ui/button";
import { SITE, TOKEN, TOTAL_FEE } from "@/lib/data";

export const metadata: Metadata = { title: `Trade ${TOKEN.symbol}` };

export default function TradePage() {
  return (
    <>
      <TerminalTitle title="Trade" accent={TOKEN.symbol} />
      <div className="mx-auto flex max-w-[1240px] items-start gap-3 border-x border-b bg-orange-soft/50 px-4 py-3 text-sm sm:px-8">
        <CircleAlert className="mt-0.5 size-4 shrink-0 text-orange" />
        <p>
          Only trade the official address shown here{SITE.xHandle ? ` and posted by ${SITE.xHandle}` : ""}. At launch the buy fee starts at {TOKEN.openingFeePct}% and falls to {TOTAL_FEE}% over {TOKEN.openingFeeSeconds} seconds, and for {TOKEN.protectionSeconds / 60} minutes no wallet can hold more than {TOKEN.walletCapPct}% of supply. Trades are final.
        </p>
      </div>
      {TOKEN.address ? (
        <TokenTerminal token={TOKEN.address} poolId={TOKEN.poolId} side={<Swap />} brand />
      ) : (
        <PreLaunch />
      )}
    </>
  );
}

function PreLaunch() {
  return (
    <div className="mx-auto grid max-w-[1240px] border-x lg:grid-cols-[1fr_360px]">
      <div className="relative min-h-[560px] overflow-hidden border-b lg:border-r lg:border-b-0">
        <div className="grid-lines absolute inset-0" />
        <PixelField className="absolute inset-x-0 bottom-0 h-[55%] w-full" cell={12} height={0.6} />
        <div className="relative p-8 sm:p-12">
          <Tag>Pre-launch</Tag>
          <h2 className="mt-6 max-w-lg text-[clamp(2.2rem,4.5vw,3.6rem)] leading-[0.95] font-semibold">
            The chart goes live the second <span className="pixel text-orange">{TOKEN.symbol}</span> launches.
          </h2>
          <p className="mt-4 max-w-md text-muted-foreground">
            {TOKEN.symbol} launches on {SITE.launchpad}. When the pool opens, this page turns into a live terminal: candles, buys and sells, holders and the swap.
          </p>
          <div className="mt-8 flex flex-wrap gap-2">
            <Button asChild className="h-11 bg-ink px-5 font-mono text-[0.7rem] tracking-[0.12em] uppercase hover:bg-orange">
              <Link href="/app">Explain a wallet</Link>
            </Button>
            <Button asChild variant="outline" className="h-11 border-foreground px-5 font-mono text-[0.7rem] tracking-[0.12em] uppercase">
              <Link href="/token">Try the terminal on any token</Link>
            </Button>
          </div>
        </div>
      </div>
      <aside className="p-4">
        <Swap />
      </aside>
    </div>
  );
}
