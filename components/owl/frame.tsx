import { cn } from "@/lib/utils";

/** The page frame: a centred column with hairline sides, like a spec sheet. */
export function Frame({ children, className, dark }: { children: React.ReactNode; className?: string; dark?: boolean }) {
  return (
    <div className={cn(dark ? "bg-ink text-white" : "", className)}>
      <div className={cn("mx-auto max-w-[1240px] border-x", dark ? "border-white/10" : "border-border")}>{children}</div>
    </div>
  );
}

/** A numbered row: index in the gutter, content on the right. */
export function Row({ n, children, className, dark, gutterClassName }: { n: string; children: React.ReactNode; className?: string; dark?: boolean; gutterClassName?: string }) {
  return (
    <div className={cn("grid grid-cols-[44px_1fr] border-b sm:grid-cols-[120px_1fr] lg:grid-cols-[150px_1fr]", dark ? "border-white/10" : "border-border")}>
      <div className={cn("label border-r px-3 py-5 sm:px-5", dark ? "border-white/10 text-white/40" : "border-border text-muted-foreground", gutterClassName)}>{n}</div>
      <div className={cn("min-w-0", className)}>{children}</div>
    </div>
  );
}

/** Small boxed label, like "■ THE PROBLEM". */
export function Tag({ children, className, dark }: { children: React.ReactNode; className?: string; dark?: boolean }) {
  return (
    <span className={cn("label inline-flex items-center gap-2 border px-2 py-1", dark ? "border-white/20 text-white/80" : "border-border text-foreground", className)}>
      <span className="size-1.5 bg-orange" />
      {children}
    </span>
  );
}
