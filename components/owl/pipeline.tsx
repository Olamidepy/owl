"use client";

import { motion } from "motion/react";
import { BookOpenText, Database, Gauge, Shapes } from "lucide-react";

import { PixelField } from "@/components/owl/pixel-field";

const NODES = [
  { icon: Database, name: "Read", note: "full history", col: 1, row: 1, hot: true },
  { icon: Shapes, name: "Classify", note: "buy · sell · approve", col: 4, row: 0 },
  { icon: Gauge, name: "Score", note: "risk 0–100", col: 6, row: 2, hot: true },
  { icon: BookOpenText, name: "Explain", note: "plain english", col: 10, row: 1 },
];

/** Row 03 of the landing: the four steps Owl runs, on graph paper, over a breathing pixel mound. */
export function Pipeline() {
  return (
    <div className="relative h-[340px] overflow-hidden sm:h-[300px]">
      <div className="grid-lines absolute inset-0" />
      <PixelField className="absolute inset-x-0 bottom-0 h-[62%] w-full" cell={11} height={0.75} />
      <div className="absolute inset-0 hidden sm:block">
        {NODES.map((n, i) => (
          <motion.div
            key={n.name}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ delay: 0.15 + i * 0.18, duration: 0.5 }}
            className="absolute"
            style={{ left: `calc(${n.col} * 8.333%)`, top: `${n.row * 60}px` }}
          >
            <div className={`relative flex h-[60px] w-[180px] items-center gap-2.5 px-4 ${n.hot ? "bg-orange-soft" : ""}`}>
              {n.hot ? <span className="absolute top-0 left-0 h-[60px] w-px origin-top-left rotate-[-45deg] bg-orange" style={{ height: 85 }} /> : null}
              <n.icon className={`size-4 ${n.hot ? "text-orange" : ""}`} aria-hidden="true" />
              <span className={`label ${n.hot ? "text-orange" : "text-foreground"}`}>{n.name}</span>
              <span className="absolute bottom-1.5 left-4 font-mono text-[10px] text-muted-foreground">{n.note}</span>
            </div>
          </motion.div>
        ))}
        <motion.span
          className="absolute top-[30px] left-[8.333%] h-px bg-orange"
          initial={{ width: 0 }}
          whileInView={{ width: "75%" }}
          viewport={{ once: true }}
          transition={{ delay: 0.9, duration: 1.4, ease: "easeInOut" }}
        />
      </div>
      <div className="absolute inset-x-4 top-4 grid grid-cols-2 gap-2 sm:hidden">
        {NODES.map((n) => (
          <div key={n.name} className="flex items-center gap-2 border bg-background/90 px-3 py-2">
            <n.icon className="size-4 text-orange" aria-hidden="true" />
            <span className="label">{n.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
