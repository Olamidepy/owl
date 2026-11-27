import { NextResponse, type NextRequest } from "next/server";

export const dynamic = "force-dynamic";

// Optional AI write-up. Without ANTHROPIC_API_KEY the app uses Owl's built-in story and this returns 204.
const KEY = process.env.ANTHROPIC_API_KEY;
const MODEL = process.env.OWL_AI_MODEL || "claude-haiku-5-5";

export async function POST(req: NextRequest) {
  if (!KEY) return new NextResponse(null, { status: 204 });
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  const facts = JSON.stringify(body).slice(0, 12_000);

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": KEY, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 400,
      system:
        "You are Owl, an onchain analyst. Using ONLY the JSON facts given, write 3 to 5 short plain-English sentences describing what this Ethereum wallet has been doing. Be specific with numbers from the facts, never invent anything, never give financial advice or predictions. Mention risks only if they appear in the facts. Return one sentence per line, no bullets, no headings.",
      messages: [{ role: "user", content: facts }],
    }),
  }).catch(() => null);

  if (!res || !res.ok) return new NextResponse(null, { status: 204 });
  const data = (await res.json()) as { content?: { type: string; text?: string }[] };
  const text = data.content?.find((c) => c.type === "text")?.text ?? "";
  const story = text.split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 6);
  return NextResponse.json({ story }, { headers: { "cache-control": "no-store" } });
}
