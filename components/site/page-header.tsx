import { DecodeText } from "@/components/owl/decode-text";
import { Tag } from "@/components/owl/frame";

/** Page opener for inner pages: tag, big headline that decodes itself, short body. */
export function PageHeader({ eyebrow, title, accent, body, children }: { eyebrow?: string; title: string; accent?: string; body?: string; children?: React.ReactNode }) {
  return (
    <header className="mx-auto max-w-[1240px] border-x border-b px-4 pt-14 pb-12 sm:px-8 sm:pt-20">
      {eyebrow ? <Tag className="mb-6">{eyebrow}</Tag> : null}
      <h1 className="text-[clamp(2.6rem,6.5vw,5.2rem)] leading-[0.95] font-semibold">
        {title}
        {accent ? (
          <>
            {" "}
            <DecodeText text={accent} className="pixel text-orange" />
          </>
        ) : null}
      </h1>
      {body ? <p className="mt-5 max-w-[60ch] text-lg text-muted-foreground">{body}</p> : null}
      {children}
    </header>
  );
}
