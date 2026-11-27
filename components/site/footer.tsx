import Link from "next/link";

import { LogoMark, Wordmark } from "@/components/site/logo";
import { XIcon } from "@/components/site/x-icon";
import { NAV, SITE } from "@/lib/data";

export function Footer() {
  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto max-w-[1240px] border-x border-white/10">
        <div className="grid gap-10 px-6 py-14 md:grid-cols-[1fr_auto]">
          <div className="max-w-sm">
            <Link href="/" aria-label="Owl home" className="inline-flex">
              <Wordmark className="text-xl text-white" />
            </Link>
            <p className="mt-4 text-sm text-white/60">{SITE.tagline}</p>
          </div>
          <div className="flex flex-wrap items-start gap-x-6 gap-y-3">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="label text-white/60 hover:text-orange">
                {n.label}
              </Link>
            ))}
            <a href={SITE.launchpadUrl} target="_blank" rel="noopener noreferrer" className="label text-white/60 hover:text-orange">
              {SITE.launchpad}
            </a>
            {SITE.x ? (
              <a href={SITE.x} target="_blank" rel="noopener noreferrer" aria-label="Owl on X" className="text-white/60 hover:text-orange">
                <XIcon className="size-4" />
              </a>
            ) : null}
          </div>
        </div>
        <div className="relative overflow-hidden border-t border-white/10">
          <p className="pointer-events-none select-none px-4 py-2 text-[clamp(5rem,24vw,22rem)] leading-[0.8] font-semibold tracking-[-0.07em] text-white/[0.04]">owl</p>
          <LogoMark className="absolute right-8 bottom-8 size-14 text-orange" />
        </div>
        <p className="border-t border-white/10 px-6 py-6 text-xs text-white/45">
          Owl reads public blockchain data and describes it. Nothing here is financial advice. Tokens can lose all value and trades are final. Owl will never DM you an address or ask for your seed phrase.
        </p>
      </div>
    </footer>
  );
}
