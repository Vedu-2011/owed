import type { Metadata } from "next";
import { loadBench, loadFresh, loadStreetFold } from "@/components/method/bench";
import { loadCredits } from "@/components/method/credits";
import { METHOD_ES } from "@/components/method/es";
import { MethodPage } from "@/components/method/MethodPage";
import { readPipeline } from "@/lib/ui/pipeline";

export const metadata: Metadata = { title: METHOD_ES.title, description: METHOD_ES.description };

export default function MethodEs() {
  return <MethodPage t={METHOD_ES} lang="es" bench={loadBench()} fresh={loadFresh()} streetFold={loadStreetFold()} credits={loadCredits()} pipeline={readPipeline()} />;
}
