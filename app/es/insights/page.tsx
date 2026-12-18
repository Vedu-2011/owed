import type { Metadata } from "next";
import { InsightsView } from "@/components/insights/InsightsView";
import { readInsights } from "@/lib/ui/insights";
import { INSIGHTS_ES } from "@/lib/ui/insights-strings";
import { CHECK_PAGE_READY } from "@/lib/ui/check-link";

export const metadata: Metadata = { title: INSIGHTS_ES.title, description: INSIGHTS_ES.description };

export default function InsightsPageEs() {
  return <InsightsView data={readInsights()} t={INSIGHTS_ES} lang="es" showCheckLink={CHECK_PAGE_READY} />;
}
