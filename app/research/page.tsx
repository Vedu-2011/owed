import type { Metadata } from "next";
import { ResearchView } from "@/components/research/ResearchView";
import { accuracyChecks, listDownloads, readLeftBehind, readResearchFacts } from "@/lib/ui/research";
import { RESEARCH_EN } from "@/lib/ui/research-strings";

export const metadata: Metadata = { title: RESEARCH_EN.title, description: RESEARCH_EN.description };

export default function ResearchPage() {
  return <ResearchView facts={readResearchFacts()} checks={accuracyChecks()} downloads={listDownloads()} leftBehind={readLeftBehind()} />;
}
