import type { Metadata } from "next";
import { CheckView } from "@/components/check/CheckView";
import { WORDS_EN } from "@/lib/check/words";

export const metadata: Metadata = { title: WORDS_EN.title, description: WORDS_EN.description };

export default function CheckPage({ searchParams }: PageProps<"/check">) {
  return <CheckView searchParams={searchParams} lang="en" />;
}
