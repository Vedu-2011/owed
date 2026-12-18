import type { Metadata } from "next";
import { InsightsView } from "@/components/insights/InsightsView";
import { readInsights } from "@/lib/ui/insights";
import { INSIGHTS_EN } from "@/lib/ui/insights-strings";
import { CHECK_PAGE_READY } from "@/lib/ui/check-link";

export const metadata: Metadata = { title: INSIGHTS_EN.title, description: INSIGHTS_EN.description };

export default function InsightsPage() {
  return <InsightsView data={readInsights()} showCheckLink={CHECK_PAGE_READY} />;
}
