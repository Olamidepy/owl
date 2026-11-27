import type { Metadata } from "next";

import { Tag } from "@/components/owl/frame";
import { OwlSearch } from "@/components/owl/search";
import { TerminalTitle, TokenTerminal } from "@/components/owl/token-terminal";
import { Trending } from "@/components/owl/trending";

export const metadata: Metadata = {
  title: "Token terminal",
  description: "Live candles, liquidity, buys versus sells, holders and Owl's plain-English read for any Ethereum token.",
};

export default async function TokenPage({ searchParams }: { searchParams: Promise<{ address?: string }> }) {
  const { address = "" } = await searchParams;
  const valid = /^0x[0-9a-fA-F]{40}$/.test(address.trim());
  return (
    <>
      <TerminalTitle title="Read any" accent="token." />
      <div className="mx-auto grid max-w-[1240px] gap-4 border-x border-b px-4 py-4 sm:px-8 lg:grid-cols-[1fr_520px] lg:items-center">
        <p className="text-sm text-muted-foreground">Paste a token contract on Ethereum. Owl finds its main pool and reads it live.</p>
        <OwlSearch target="/token" initial={address} examples={false} />
      </div>
      {valid ? (
        <TokenTerminal key={address} token={address.trim()} />
      ) : (
        <div className="mx-auto max-w-[1240px] border-x">
          <div className="flex items-center gap-3 border-b px-5 py-4">
            <Tag>Trending on Ethereum</Tag>
            {address ? <span className="text-sm text-destructive">That isn&apos;t a token contract address.</span> : null}
          </div>
          <Trending />
        </div>
      )}
    </>
  );
}
