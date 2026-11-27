"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

const GLYPHS = "0123456789abcdef░▒▓█<>/\\=+*#";

/**
 * Text that decodes itself: every letter cycles through hex and block glyphs, then locks in,
 * left to right. Runs when it scrolls into view, and again on hover.
 */
export function DecodeText({
  text,
  className,
  speed = 28,
  delay = 0,
  hover = true,
  as: Tag = "span",
}: {
  text: string;
  className?: string;
  speed?: number;
  delay?: number;
  hover?: boolean;
  as?: "span" | "h1" | "h2" | "h3" | "p" | "div";
}) {
  const [out, setOut] = React.useState(text);
  const ref = React.useRef<HTMLElement | null>(null);
  const timer = React.useRef<number | null>(null);

  const run = React.useCallback(() => {
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setOut(text);
    if (timer.current) window.clearInterval(timer.current);
    let frame = 0;
    const total = text.length * 2 + 8;
    timer.current = window.setInterval(() => {
      frame++;
      const locked = Math.floor((frame / total) * text.length * 1.15);
      setOut(
        text
          .split("")
          .map((ch, i) => (ch === " " || i < locked ? ch : GLYPHS[(i * 7 + frame * 3) % GLYPHS.length]))
          .join(""),
      );
      if (locked >= text.length) {
        window.clearInterval(timer.current!);
        setOut(text);
      }
    }, speed);
  }, [text, speed]);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (e) => {
        if (e.some((x) => x.isIntersecting)) {
          window.setTimeout(run, delay);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (timer.current) window.clearInterval(timer.current);
    };
  }, [run, delay]);

  return React.createElement(
    Tag,
    {
      ref,
      className: cn("whitespace-pre-wrap", className),
      onMouseEnter: hover ? run : undefined,
      "aria-label": text,
    },
    <span aria-hidden="true">{out}</span>,
  );
}
