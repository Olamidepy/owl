"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";

import { usd } from "@/lib/owl/analyze";
import { GECKO } from "@/lib/owl/gecko";
import { cn } from "@/lib/utils";

type Row = { token: string; name: string; price: number; change: number; volume: number; liquidity: number };

/** Live trending pools on Ethereum, straight from GeckoTerminal. */
export function Trending() {
  const { data, isLoading } = useQuery({
    queryKey: ["trending"],
    refetchInterval: 60_000,
    queryFn: async () => {
      const res = await fetch(`${GECKO}/networks/eth/trending_pools?page=1`, { headers: { accept: "application/json" } });
      const body = (await res.json()) as { data: { attributes: Record<string, any>; relationships: { base_token: { data: { id: string } } } }[] };
      return body.data.slice(0, 12).map((p): Row => ({
        token: p.relationships.base_token.data.id.replace(/^eth_/, ""),
        name: p.attributes.name,
        price: Number(p.attributes.base_token_price_usd),
        change: Number(p.attributes.price_change_percentage?.h24 ?? 0),
        volume: Number(p.attributes.volume_usd?.h24 ?? 0),
        liquidity: Number(p.attributes.reserve_in_usd ?? 0),
      }));
    },
  });
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] text-sm">
        <thead>
          <tr className="label border-b text-left text-muted-foreground">
            <th className="px-5 py-3 font-normal">#</th>
            <th className="px-5 py-3 font-normal">Pool</th>
            <th className="px-5 py-3 text-right font-normal">24h</th>
            <th className="px-5 py-3 text-right font-normal">Volume</th>
            <th className="px-5 py-3 text-right font-normal">Liquidity</th>
          </tr>
        </thead>
        <tbody>
          {(data ?? []).map((r, i) => (
            <tr key={r.token + i} className="group border-b hover:bg-white">
              <td className="px-5 py-3 font-mono text-xs text-muted-foreground">{i + 1}</td>
              <td className="px-5 py-3">
                <Link href={`/token?address=${r.token}`} className="font-medium group-hover:text-orange">{r.name}</Link>
              </td>
              <td className={cn("num px-5 py-3 text-right font-mono text-xs", r.change >= 0 ? "text-up" : "text-down")}>{r.change >= 0 ? "+" : ""}{r.change.toFixed(1)}%</td>
              <td className="num px-5 py-3 text-right font-mono text-xs">{usd(r.volume)}</td>
              <td className="num px-5 py-3 text-right font-mono text-xs">{usd(r.liquidity)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {isLoading ? <p className="px-5 py-8 text-sm text-muted-foreground">Loading trending pools…</p> : null}
    </div>
  );
}
