import type { Metadata } from "next";
import { CheckupView } from "@/components/checkup/CheckupView";
import { CHECKUP_ES } from "@/lib/checkup/content";
import { loadCheckupFacts } from "@/lib/checkup/facts";

export const metadata: Metadata = { title: CHECKUP_ES.title, description: CHECKUP_ES.description };

export default function CheckupPageEs() {
  return <CheckupView lang="es" facts={loadCheckupFacts()} />;
}
