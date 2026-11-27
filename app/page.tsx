import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { CountUp } from "@/components/owl/count-up";
import { DecodeText } from "@/components/owl/decode-text";
import { Frame, Row, Tag } from "@/components/owl/frame";
import { LiveFeed, LiveTicker } from "@/components/owl/live";
import { PixelField } from "@/components/owl/pixel-field";
import { Pipeline } from "@/components/owl/pipeline";
import { OwlSearch } from "@/components/owl/search";
import { Terminal } from "@/components/owl/terminal";
import { LogoMark } from "@/components/site/logo";
import { Reveal } from "@/components/site/reveal";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { FAQ, FEATURES, PROBLEMS, SITE, STEPS, TOKEN } from "@/lib/data";

export default function Home() {
  return (
    <>
      <Frame>
        {/* 01 live bar */}
        <Row n="01" className="bg-white">
          <LiveTicker />
        </Row>

        {/* 02 hero */}
        <Row n="02" className="relative">
          <span className="absolute top-0 left-0 size-3 bg-orange" />
          <div className="grid gap-10 px-5 pt-14 pb-14 sm:px-10 lg:grid-cols-[1.25fr_1fr] lg:items-end lg:pt-20 [&>*]:min-w-0">
            <div>
              <h1 className="text-[2.1rem] leading-[0.95] sm:text-[clamp(2.8rem,6.6vw,5.8rem)] sm:leading-[0.92] font-semibold">
                <span className="flex items-center gap-4">
                  <LogoMark className="size-[0.55em] text-orange" />
                  <DecodeText text="Every wallet." speed={22} />
                </span>
                <span className="block">
                  One <DecodeText text="clear story" className="pixel font-normal text-orange" delay={350} speed={34} />.
                </span>
              </h1>
            </div>
            <div className="lg:pb-3">
              <p className="max-w-[46ch] text-[17px] leading-relaxed text-muted-foreground">
                Owl is an AI agent that reads any Ethereum wallet and tells you what it did: trades, transfers, approvals and risks. No hex, no guessing, nothing to connect.
              </p>
              <OwlSearch className="mt-6" />
            </div>
          </div>
        </Row>

        {/* 03 pipeline */}
        <Row n="03">
          <Pipeline />
        </Row>

        {/* 04 live feed */}
        <Row n="04" className="grid lg:grid-cols-[340px_1fr]">
          <div className="border-b px-5 py-8 sm:px-8 lg:border-r lg:border-b-0">
            <Tag>Live</Tag>
            <h2 className="mt-5 text-3xl leading-tight font-semibold">
              Reading Ethereum <span className="pixel text-orange">right now</span>.
            </h2>
            <p className="mt-3 text-sm text-muted-foreground">Real transactions from the latest blocks, decoded into sentences as they land. Click any one to explain the wallet behind it.</p>
          </div>
          <LiveFeed className="min-h-[300px] bg-white" rows={8} />
        </Row>
      </Frame>

      {/* 05 problem (dark) */}
      <Frame dark>
        <Row n="05" dark className="px-5 py-14 sm:px-10">
          <Tag dark>The problem</Tag>
          <Reveal>
            <h2 className="mt-6 text-[clamp(2.4rem,5vw,4rem)] leading-[1] font-semibold">
              Wallets don&apos;t <DecodeText text="explain themselves" className="pixel text-orange" />.
            </h2>
          </Reveal>
          <div className="mt-10 grid border border-white/10 md:grid-cols-2">
            {PROBLEMS.map((p, i) => (
              <Reveal key={p.title} delay={i * 80} className={`flex items-center gap-5 p-6 ${i % 2 === 0 ? "md:border-r" : ""} ${i < 2 ? "border-b" : ""} border-white/10`}>
                <span className="pixel grid h-16 min-w-16 place-items-center border border-white/15 px-3 text-4xl text-white">{p.n}</span>
                <span>
                  <span className="block text-lg">{p.title}</span>
                  <span className="text-sm text-white/50">{p.body}</span>
                </span>
              </Reveal>
            ))}
          </div>
          <div className="grid border-x border-b border-white/10 lg:grid-cols-[1fr_1.1fr]">
            <div className="p-8">
              <p className="label text-orange">With Owl</p>
              <h3 className="mt-4 text-[clamp(2rem,4vw,3.2rem)] leading-[1.02] font-semibold">
                Read, decoded and explained in <span className="text-orange">seconds</span>.
              </h3>
              <Button asChild className="mt-8 h-11 bg-white px-5 font-mono text-[0.7rem] tracking-[0.12em] text-ink uppercase hover:bg-orange hover:text-white">
                <Link href="/app">
                  <LogoMark className="size-4 text-orange" /> Explain a wallet
                </Link>
              </Button>
            </div>
            <div className="grid-lines-dark border-t border-white/10 p-4 sm:p-8 lg:border-t-0 lg:border-l">
              <Terminal />
            </div>
          </div>
        </Row>
      </Frame>

      <Frame>
        {/* 06 how */}
        <Row n="06" className="px-5 py-14 sm:px-10">
          <div id="how" className="scroll-mt-24" />
          <Tag>How it works</Tag>
          <h2 className="mt-6 max-w-3xl text-[clamp(2.2rem,4.6vw,3.6rem)] leading-[1] font-semibold">
            Four steps from <span className="pixel text-orange">0x</span> to a story.
          </h2>
          <ol className="mt-10 grid border md:grid-cols-4">
            {STEPS.map((s, i) => (
              <Reveal as="li" key={s.n} delay={i * 90} className={`group relative p-6 transition-colors hover:bg-white ${i > 0 ? "border-t md:border-t-0 md:border-l" : ""}`}>
                <span className="pixel text-5xl text-orange">{s.n}</span>
                <p className="mt-6 text-xl font-semibold">{s.title}</p>
                <p className="mt-2 text-sm text-muted-foreground">{s.body}</p>
                <span className="absolute right-0 bottom-0 h-0.5 w-0 bg-orange transition-all duration-500 group-hover:w-full" />
              </Reveal>
            ))}
          </ol>
        </Row>

        {/* 07 features */}
        <Row n="07" className="px-5 py-14 sm:px-10">
          <Tag>What you get</Tag>
          <h2 className="mt-6 max-w-3xl text-[clamp(2.2rem,4.6vw,3.6rem)] leading-[1] font-semibold">
            One agent. <span className="pixel text-orange">Six lenses</span>.
          </h2>
          <div className="mt-10 grid border sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, i) => (
              <Reveal key={f.tag} delay={(i % 3) * 80} className="group relative min-h-[190px] border-b p-6 transition-colors hover:bg-ink hover:text-white sm:[&:nth-child(odd)]:border-r lg:[&:nth-child(odd)]:border-r-0 lg:[&:not(:nth-child(3n))]:border-r">
                <span className="label text-orange">{f.tag}</span>
                <p className="mt-8 text-xl font-semibold">{f.title}</p>
                <p className="mt-2 text-sm text-muted-foreground group-hover:text-white/60">{f.body}</p>
                <ArrowUpRight className="absolute top-6 right-6 size-4 opacity-0 transition-opacity group-hover:opacity-100" />
              </Reveal>
            ))}
          </div>
        </Row>

        {/* 08 token */}
        <Row n="08" className="grid lg:grid-cols-2">
          <div className="border-b px-5 py-14 sm:px-10 lg:border-r lg:border-b-0">
            <Tag>Token</Tag>
            <h2 className="mt-6 text-[clamp(3rem,7vw,5.5rem)] leading-[0.9] font-semibold">
              <DecodeText text={TOKEN.symbol} className="pixel text-orange" />
            </h2>
            <p className="mt-5 max-w-md text-muted-foreground">
              The token behind Owl, launching on {SITE.launchpad}. Holding it unlocks the full agent: unlimited wallets, instant risk alerts and exports.
            </p>
            <div className="mt-8 flex flex-wrap gap-2">
              <Button asChild className="h-11 bg-ink px-5 font-mono text-[0.7rem] tracking-[0.12em] uppercase hover:bg-orange">
                <Link href="/trade">Open terminal <ArrowRight className="size-3.5" /></Link>
              </Button>
              <Button asChild variant="outline" className="h-11 border-foreground px-5 font-mono text-[0.7rem] tracking-[0.12em] uppercase">
                <Link href="/app">Explain a wallet</Link>
              </Button>
            </div>
          </div>
          <div className="grid grid-cols-2">
            {[
              { k: "Supply", v: <CountUp value={TOKEN.supply} divide={1e9} decimals={2} suffix="B" /> },
              { k: "Team allocation", v: "0%" },
              { k: "Liquidity", v: "Locked" },
              { k: "Chain", v: SITE.chain },
            ].map((x, i) => (
              <div key={x.k} className={`p-6 sm:p-8 ${i % 2 === 0 ? "border-r" : ""} ${i < 2 ? "border-b" : ""}`}>
                <p className="label text-muted-foreground">{x.k}</p>
                <p className="pixel mt-4 text-3xl sm:text-4xl">{x.v}</p>
              </div>
            ))}
          </div>
        </Row>

        {/* 09 faq */}
        <Row n="09" className="grid gap-10 px-5 py-14 sm:px-10 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <Tag>FAQ</Tag>
            <h2 className="mt-6 text-[clamp(2.2rem,4.6vw,3.6rem)] leading-[1] font-semibold">
              Questions, <span className="pixel text-orange">answered</span>.
            </h2>
          </div>
          <Accordion type="single" collapsible className="border-t">
            {FAQ.map((f) => (
              <AccordionItem key={f.q} value={f.q} className="border-b">
                <AccordionTrigger className="py-5 text-left text-base font-medium hover:no-underline">{f.q}</AccordionTrigger>
                <AccordionContent className="pb-5 text-muted-foreground">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Row>
      </Frame>

      {/* 10 close */}
      <Frame dark>
        <Row n="10" dark className="relative overflow-hidden">
          <PixelField className="absolute inset-x-0 bottom-0 h-[70%] w-full opacity-90" cell={14} height={0.7} />
          <div className="relative px-5 py-24 text-center sm:px-10">
            <h2 className="text-[clamp(3rem,8vw,7rem)] leading-[0.9] font-semibold">
              Read any <DecodeText text="wallet" className="pixel text-orange" />.
            </h2>
            <OwlSearch className="mx-auto mt-10 max-w-xl text-left" dark />
          </div>
        </Row>
      </Frame>
    </>
  );
}
