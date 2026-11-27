import type { Metadata } from "next";

import { Explainer } from "@/components/owl/explainer";

export const metadata: Metadata = {
  title: "Explain a wallet",
  description: "Paste any Ethereum wallet or ENS name and Owl explains what it did, in plain English.",
};

export default async function AppPage({ searchParams }: { searchParams: Promise<{ address?: string }> }) {
  const { address = "" } = await searchParams;
  return <Explainer key={address} query={address} />;
}
