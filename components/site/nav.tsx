"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";

import { ConnectWallet } from "@/components/site/connect-wallet";
import { LogoMark, Wordmark } from "@/components/site/logo";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { NAV } from "@/lib/data";
import { cn } from "@/lib/utils";

const active = (pathname: string, href: string) => (href === "/" ? pathname === "/" : !href.includes("#") && pathname.startsWith(href));

export function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-4 sm:pt-4">
      <nav
        aria-label="Main"
        className={cn(
          "pointer-events-auto mx-auto flex h-14 items-center justify-between gap-4 border bg-background/80 pr-2 pl-4 backdrop-blur-xl transition-[max-width,box-shadow,background-color] duration-500",
          scrolled ? "max-w-[1060px] bg-background/92 shadow-[0_10px_30px_-12px_rgba(17,17,17,0.25)]" : "max-w-[1200px]",
        )}
      >
        <Link href="/" aria-label="Owl home" className="group flex items-center">
          <LogoMark className="h-8 w-11 text-orange transition-transform duration-300 group-hover:scale-110" />
        </Link>

        <ul className="hidden items-stretch border md:flex">
          {NAV.map((item, i) => {
            const on = active(pathname, item.href);
            return (
              <li key={item.href} className={cn(i > 0 && "border-l")}>
                <Link href={item.href} className={cn("label relative flex h-9 items-center px-4 transition-colors", on ? "bg-white text-foreground" : "text-muted-foreground hover:bg-white hover:text-foreground")}>
                  {on ? <span className="absolute top-0 left-1/2 h-0.5 w-3 -translate-x-1/2 bg-orange" /> : null}
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          <ConnectWallet className="hidden h-9 border border-foreground bg-transparent px-4 font-mono text-[0.68rem] tracking-[0.12em] text-foreground uppercase hover:bg-foreground hover:text-background sm:inline-flex" />
          <Button asChild className="hidden h-9 bg-ink px-4 font-mono text-[0.68rem] tracking-[0.12em] uppercase hover:bg-orange lg:inline-flex">
            <Link href="/app">Launch app</Link>
          </Button>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="icon" className="md:hidden" aria-label="Open menu">
                <Menu />
              </Button>
            </DialogTrigger>
            <DialogContent className="top-4 translate-y-0 sm:max-w-sm">
              <DialogTitle>
                <Wordmark className="text-lg" />
              </DialogTitle>
              <ul className="grid border">
                {[{ href: "/", label: "Home" }, ...NAV].map((item, i) => (
                  <li key={item.href} className={cn(i > 0 && "border-t")}>
                    <Link href={item.href} onClick={() => setOpen(false)} className={cn("label flex px-4 py-3.5", active(pathname, item.href) ? "bg-orange-soft text-foreground" : "text-muted-foreground")}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <ConnectWallet size="default" className="w-full" />
            </DialogContent>
          </Dialog>
        </div>
      </nav>
    </header>
  );
}
