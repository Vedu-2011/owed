import type { Metadata } from "next";
import { CheckView } from "@/components/check/CheckView";
import { WORDS_ES } from "@/lib/check/words";

export const metadata: Metadata = { title: WORDS_ES.title, description: WORDS_ES.description };

export default function CheckPageEs({ searchParams }: PageProps<"/es/check">) {
  return <CheckView searchParams={searchParams} lang="es" />;
}
