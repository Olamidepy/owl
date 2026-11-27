import { cn } from "@/lib/utils";

/** The Owl mark. Takes the current text colour, so it works on paper, ink and orange. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("inline-block size-6 shrink-0 bg-current", className)}
      style={{ maskImage: "url(/mark.png)", WebkitMaskImage: "url(/mark.png)", maskSize: "contain", WebkitMaskSize: "contain", maskRepeat: "no-repeat", WebkitMaskRepeat: "no-repeat", maskPosition: "center", WebkitMaskPosition: "center" }}
    />
  );
}

/** Orange tile with the white mark, like the app icon. */
export function LogoTile({ className }: { className?: string }) {
  return (
    <span className={cn("inline-grid size-7 shrink-0 place-items-center bg-orange text-white", className)}>
      <LogoMark className="size-[72%]" />
    </span>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-foreground", className)}>
      <LogoMark className="h-[1.4em] w-[1.8em] text-orange" />
      <span className="text-[1.05em] font-semibold tracking-[-0.03em] leading-none">Owl</span>
    </span>
  );
}
