import { cn } from "@/lib/utils";

/** A 7×7 mirrored pixel face from the address bytes, so every wallet gets its own mark. */
export function Identicon({ address, className }: { address: string; className?: string }) {
  const hex = address.toLowerCase().replace(/^0x/, "").padEnd(40, "0");
  const cells: boolean[] = [];
  for (let r = 0; r < 7; r++) {
    const row: boolean[] = [];
    for (let c = 0; c < 4; c++) row.push(parseInt(hex[(r * 4 + c) % 40], 16) > 7);
    cells.push(...row, ...row.slice(0, 3).reverse());
  }
  const hue = parseInt(hex.slice(-2), 16) > 128;
  return (
    <span className={cn("grid size-14 shrink-0 grid-cols-7 gap-px border bg-white p-1", className)} aria-hidden="true">
      {cells.map((on, i) => (
        <span key={i} className={on ? (hue && i % 3 === 0 ? "bg-ink" : "bg-orange") : ""} />
      ))}
    </span>
  );
}
