import type { Metadata } from "next";
import { CheckView } from "@/components/check/CheckView";
import { WORDS_ES } from "@/lib/check/words";

export const metadata: Metadata = { title: WORDS_ES.title, description: WORDS_ES.description };

// The verdict must be in the first HTML (no empty-form flash, works without JavaScript), so this route blocks on the address bar.
export const instant = false;

export default function CheckPageEs({ searchParams }: PageProps<"/es/check">) {
  return <CheckView searchParams={searchParams} lang="es" />;
}
