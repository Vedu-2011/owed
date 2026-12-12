// The sentences under the home headline, built from the numbers code added up. Nothing here is typed by hand.
import { formatDollars, type HomeFacts } from "@/lib/ui/money";
import { UI_STRINGS, type Lang } from "@/lib/ui/strings";

export interface HomeLines { biggest: string | null; likely: string | null; cantTell: string | null }

const groups = (n: number, lang: Lang) =>
  `${n.toLocaleString("en-US")} ${lang === "es" ? (n === 1 ? "grupo" : "grupos") : n === 1 ? "group" : "groups"}`;

export function homeLines(facts: HomeFacts, lang: Lang): HomeLines {
  const t = UI_STRINGS[lang];
  return {
    biggest: facts.biggest ? t.biggestLine(formatDollars(facts.biggest.dollars), facts.biggest.percent.toLocaleString("en-US")) : null,
    likely: facts.likely.dollars > 0 ? t.likelyLine(formatDollars(facts.likely.dollars), groups(facts.likely.orgCount, lang)) : null,
    cantTell: facts.cantTell.dollars > 0 ? t.cantTellLine(formatDollars(facts.cantTell.dollars), groups(facts.cantTell.orgCount, lang)) : null,
  };
}
