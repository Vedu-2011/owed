// The short version at the top of /research: it leads with the larger Dec 23 check and names the first, smaller check
// as a first check, never as a second one that "also" agrees. Numbers come from the data files, not from this test.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RecallLead } from "@/components/research/RecallLead";
import { readFirstRecall, readRecallFloor } from "@/lib/ui/recall-floor";
import recallV2 from "@/analysis/recall-v2/results.json";

const text = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").replaceAll("&#x27;", "'");

describe("RecallLead", () => {
  const lead = readRecallFloor()!;
  const first = readFirstRecall()!;
  const pairs = recallV2.countedSampled.toLocaleString("en-US");

  it("English leads with the larger check and calls the smaller one the first check", () => {
    const t = text(renderToStaticMarkup(<RecallLead lang="en" />));
    expect(t).toContain(`Confirmed holds only about ${lead.percent}% of the real matches I can find (range ${lead.low}% to ${lead.high}%).`);
    expect(t).toContain(`The ${lead.percent}% comes from my larger check on Dec 23 (${pairs} pairs, each read by two blind AI reviewers).`);
    expect(t).toContain(`A first, smaller check found ${first.percent}% (range ${first.low}% to ${first.high}%).`);
    expect(t).not.toMatch(/Both say|second check/i);
  });

  it("Spanish says the same thing", () => {
    const t = text(renderToStaticMarkup(<RecallLead lang="es" />));
    const es = (n: number) => n.toLocaleString("es-US", { maximumFractionDigits: 1 });
    expect(t).toContain(`alrededor del ${es(lead.percent)}% de las coincidencias reales`);
    expect(t).toContain(`El ${es(lead.percent)}% viene de mi revisión más grande, el 23 de diciembre (${recallV2.countedSampled.toLocaleString("es-US")} pares`);
    expect(t).toContain(`Una primera revisión, más pequeña, encontró ${es(first.percent)}% (rango de ${es(first.low)}% a ${es(first.high)}%).`);
    expect(t).not.toMatch(/Las dos dicen/);
  });

  it("the lead number is the larger check, not the first one", () => {
    expect(lead).toEqual({ percent: 20, low: 13, high: 25 });
    expect(first).toEqual({ percent: 17, low: 3.5, high: 23.5 });
  });
});
