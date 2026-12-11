import type { Metadata } from "next";
import { loadBench, loadFresh } from "@/components/method/bench";
import { METHOD_EN } from "@/components/method/content";
import { loadCredits } from "@/components/method/credits";
import { MethodPage } from "@/components/method/MethodPage";
import { readPipeline } from "@/lib/ui/pipeline";

export const metadata: Metadata = { title: METHOD_EN.title, description: METHOD_EN.description };

export default function Method() {
  return <MethodPage bench={loadBench()} fresh={loadFresh()} credits={loadCredits()} pipeline={readPipeline()} />;
}
