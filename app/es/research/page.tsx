import type { Metadata } from "next";
import { ResearchView } from "@/components/research/ResearchView";
import { accuracyChecks, listDownloads, readLeftBehind, readResearchFacts } from "@/lib/ui/research";
import { RESEARCH_ES } from "@/lib/ui/research-strings";

export const metadata: Metadata = { title: RESEARCH_ES.title, description: RESEARCH_ES.description };

export default function ResearchPageEs() {
  return (
    <ResearchView facts={readResearchFacts()} checks={accuracyChecks()} downloads={listDownloads()} leftBehind={readLeftBehind()} t={RESEARCH_ES} lang="es" />
  );
}
