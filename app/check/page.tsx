import type { Metadata } from "next";
import { CheckView } from "@/components/check/CheckView";
import { WORDS_EN } from "@/lib/check/words";

export const metadata: Metadata = { title: WORDS_EN.title, description: WORDS_EN.description };

// The verdict must be in the first HTML (no empty-form flash, works without JavaScript), so this route blocks on the address bar.
export const instant = false;

export default function CheckPage({ searchParams }: PageProps<"/check">) {
  return <CheckView searchParams={searchParams} lang="en" />;
}
