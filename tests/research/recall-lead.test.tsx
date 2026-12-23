// The short version at the top of /research: it leads with the first check (the number the video says) and gives the
// bigger second check right after it. Numbers come from the data files, not from this test.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RecallLead } from "@/components/research/RecallLead";
import { readRecallFloor } from "@/lib/ui/recall-floor";
import recallV2 from "@/analysis/recall-v2/results.json";

const text = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").replaceAll("&#x27;", "'");

describe("RecallLead", () => {
  const lead = readRecallFloor()!;
  const { pointRecallConfirmed, recallConfirmed } = recallV2.strict.recall;
  const second = [pointRecallConfirmed, recallConfirmed.low, recallConfirmed.high].map((n) => Math.round(n * 100));

  it("English leads with the first check, then gives the bigger one", () => {
    const t = text(renderToStaticMarkup(<RecallLead lang="en" />));
    expect(t).toContain(`Confirmed holds only about ${lead.percent}% of the real matches I can find (range ${lead.low}% to ${lead.high}%).`);
    expect(t).toContain(`The ${lead.percent}% is from my first check.`);
    expect(t).toContain(`A bigger second check on Dec 23 (${recallV2.countedSampled.toLocaleString("en-US")} pairs, each read by two blind AI reviewers) found about ${second[0]}% (${second[1]}% to ${second[2]}%).`);
  });

  it("Spanish says the same thing", () => {
    const t = text(renderToStaticMarkup(<RecallLead lang="es" />));
    expect(t).toContain(`alrededor del ${lead.percent}% de las coincidencias reales`);
    expect(t).toContain(`El ${lead.percent}% viene de mi primera revisión.`);
    expect(t).toContain(`(${recallV2.countedSampled.toLocaleString("es-US")} pares, cada uno leído a ciegas por dos revisores de IA), encontró alrededor del ${second[0]}% (${second[1]}% a ${second[2]}%).`);
  });

  it("the lead is the first check and the second line is the bigger one", () => {
    expect(lead).toEqual({ percent: 17, low: 3.5, high: 23.5 });
    expect(second).toEqual([20, 13, 25]);
  });
});
