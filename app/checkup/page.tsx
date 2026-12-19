import type { Metadata } from "next";
import { CheckupView } from "@/components/checkup/CheckupView";
import { CHECKUP_EN } from "@/lib/checkup/content";
import { loadCheckupFacts } from "@/lib/checkup/facts";

export const metadata: Metadata = { title: CHECKUP_EN.title, description: CHECKUP_EN.description };

export default function CheckupPage() {
  return <CheckupView lang="en" facts={loadCheckupFacts()} />;
}
