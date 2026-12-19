import { describe, expect, it } from "vitest";
import { buildTips, QUESTION_IDS, type Answer, type QuestionId } from "@/lib/checkup/content";
import { factsFrom } from "@/lib/checkup/facts";
import { readInsights } from "@/lib/ui/insights";
import { SOURCES } from "@/lib/check/sources";

const insights = readInsights();
const facts = insights ? factsFrom(insights) : null;
const all = (a: Answer): Record<QuestionId, Answer> => Object.fromEntries(QUESTION_IDS.map((id) => [id, a])) as Record<QuestionId, Answer>;

describe("check-up tips", () => {
  it("has 7 questions (6 to 8 allowed)", () => {
    expect(QUESTION_IDS.length).toBeGreaterThanOrEqual(6);
    expect(QUESTION_IDS.length).toBeLessThanOrEqual(8);
  });
  it("gives no tips when every answer is yes", () => {
    expect(buildTips(all("yes"), facts, "en")).toEqual([]);
  });
  it("gives one tip per no or not-sure answer, in question order", () => {
    const tips = buildTips({ ...all("yes"), checks: "no", search: "unsure" }, facts, "en");
    expect(tips.map((t) => t.id)).toEqual(["checks", "search"]);
  });
  it("gives no tips for unanswered questions", () => {
    expect(buildTips({}, facts, "en")).toEqual([]);
  });
  it("every tip cites a data line or an official source, in both languages", () => {
    for (const lang of ["en", "es"] as const) {
      for (const t of buildTips(all("no"), facts, lang)) {
        expect(t.dataLine !== null || t.source !== null, `${t.id}/${lang}`).toBe(true);
        expect(t.todo.length).toBeGreaterThan(10);
        if (t.source) expect(SOURCES[t.source]).toBeDefined();
      }
    }
  });
  it("without insights data, tips still show and only cite sources", () => {
    const tips = buildTips(all("no"), null, "en");
    expect(tips).toHaveLength(QUESTION_IDS.length);
    expect(tips.every((t) => t.dataLine === null)).toBe(true);
    expect(tips.filter((t) => t.source).map((t) => t.id)).toEqual(["search", "fee"]);
  });
  it("data-line numbers come from the data file, with its date", () => {
    if (!insights || !facts) return;
    const [checks] = buildTips({ checks: "no" }, facts, "en");
    const s = (c: string) => insights.byPropertyType.find((t) => t.code === c)?.properties ?? 0;
    expect(checks.dataLine).toContain((s("CK13") + s("CK01") + s("MS11")).toLocaleString("en-US"));
    expect(checks.dataLine).toMatch(/2026/);
    const [fee] = buildTips({ fee: "no" }, facts, "en");
    expect(fee.dataLine).toContain(`${insights.finderFee.capPct}%`);
  });
  it("Spanish tips differ from English", () => {
    const en = buildTips(all("no"), facts, "en");
    const es = buildTips(all("no"), facts, "es");
    en.forEach((t, i) => expect(es[i].todo).not.toBe(t.todo));
  });
});
