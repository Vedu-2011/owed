// Groups my own accuracy check did not agree with: one warning, no claim kit, never "Confirmed", and no total moves.
import { describe, expect, it, vi } from "vitest";

// The two groups are in the live files, not in the made-up practice data.
vi.hoisted(() => { process.env.OWED_DATA = "live"; });
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { ActionResult } from "@/components/home/ActionResult";
import { OrgCard } from "@/components/check/CheckParts";
import { actionFrom } from "@/lib/check/action";
import { asShown, DOUBTED_EINS, doubtOf, doubtsFrom } from "@/lib/check/doubt";
import { orgCash } from "@/lib/check/org";
import { CENTER_EN, CENTER_ES } from "@/lib/check/words-center";
import { OrgResultSchema, type OrgResult } from "@/lib/schema";
import { DOUBT_WORDS } from "@/lib/ui/doubt-words";
import { groupCard } from "@/lib/ui/share-card";
import { headline } from "@/lib/ui/money";

const M = createRequire(import.meta.url)("../../extension/match.js");
const live = (ein: string): OrgResult =>
  OrgResultSchema.parse(JSON.parse(readFileSync(path.resolve(__dirname, `../../public-data/live/orgs/${ein}.json`), "utf8")));
const WRONG = "562533621", UNSURE = "943357670", NORMAL = "770039617";
const DOUBTED = [[WRONG, "wrong"], [UNSURE, "unsure"]] as const;
const LANGS = ["en", "es"] as const;
const KIT = /claim kit|kit de reclamo|check\/packet|Confirmed|Confirmad/;

describe("which groups are doubted", () => {
  it("the labels give exactly these two groups under the check's main rule", () => {
    expect(DOUBTED_EINS).toEqual([WRONG, UNSURE]);
    expect(doubtOf(WRONG)).toBe("wrong");
    expect(doubtOf(UNSURE)).toBe("unsure");
    expect(doubtOf(NORMAL)).toBeNull();
  });
  it("reads any label file: a tie-break decides, and 'different' beats 'can't tell' for one group", () => {
    const d = doubtsFrom([
      { a: "same", b: "same", c: null, ein: "1" },
      { a: "same", b: "different", c: "same", ein: "2" },
      { a: "same", b: "different", c: "different", ein: "3" },
      { a: "different", b: "different", c: null, ein: "4" },
      { a: "cant_tell", b: "cant_tell", c: null, ein: "4" },
    ]);
    expect([...d]).toEqual([["3", "wrong"], ["4", "wrong"]]);
    expect(() => doubtsFrom([{ a: "different", b: "different", c: null }])).toThrow(/no EIN/);
  });
});

describe.each(DOUBTED)("%s (%s)", (ein, doubt) => {
  it("the published record is untouched and still counts in the headline", () => {
    const r = live(ein);
    expect(headline([r]).orgCount).toBe(1);
    asShown(r);
    expect(r.matches.some((m) => m.tier === "confirmed")).toBe(true);
    expect(asShown(r).matches.some((m) => m.tier === "confirmed")).toBe(false);
  });
  it.each(LANGS)("%s: the action card is only the warning and the State's search", (lang) => {
    const a = actionFrom(live(ein));
    expect(a).toMatchObject({ state: "doubted", doubt, confirmedCents: 0, ids: [] });
    const html = renderToStaticMarkup(<ActionResult data={a} lang={lang} headingId="x" fullPageHref="/org/x" />);
    expect(html).toContain(DOUBT_WORDS[lang][doubt].title);
    expect(html).toContain(DOUBT_WORDS[lang][doubt].body);
    expect(html).toContain("action-state-search");
    expect(html).not.toMatch(KIT);
  });
  it.each(LANGS)("%s: the checker and the share card make no claim", (lang) => {
    const o = orgCash(ein);
    expect(o).toMatchObject({ doubt, confirmedCents: 0, rows: [] });
    const html = renderToStaticMarkup(<OrgCard c={lang === "es" ? CENTER_ES : CENTER_EN} lang={lang} orgId={ein} org={o} />);
    expect(html).toContain(DOUBT_WORDS[lang][doubt].title);
    expect(html).not.toMatch(KIT);
    const card = groupCard(asShown(live(ein)), lang, "live");
    expect(card.amount).toBe("");
    expect(card.badge).not.toMatch(/Confirm/);
  });
});

describe("a normal group keeps its kit", () => {
  it.each(LANGS)("%s", (lang) => {
    const r = live(NORMAL);
    expect(asShown(r)).toBe(r);
    const a = actionFrom(r);
    expect(a.state).toBe("confirmed");
    expect(a.doubt).toBeUndefined();
    const html = renderToStaticMarkup(<ActionResult data={a} lang={lang} headingId="x" />);
    expect(html).toContain("packet-link");
    expect(html).not.toContain(DOUBT_WORDS[lang].unsure.title);
    expect(orgCash(NORMAL)).toMatchObject({ confirmedCents: 131_420 });
  });
});

describe("the extension carries the same answer", () => {
  const data = (() => {
    const g: { OWED_DATA?: { count: number; total: number; groups: Record<string, { x?: string }> } } = {};
    new Function("globalThis", readFileSync(path.resolve(__dirname, "../../extension/data.js"), "utf8"))(g);
    return g.OWED_DATA!;
  })();
  it("flags the same groups, and no total or count moves", () => {
    const flagged = Object.entries(data.groups).filter(([, g]) => g.x).map(([ein, g]) => [ein, g.x]);
    expect(flagged.sort()).toEqual(DOUBTED.map((d) => [...d]));
    expect(data.count).toBe(487);
    expect(data.total).toBe(3977248.02);
  });
  it.each(LANGS)("%s: says the same words as the site", (lang) => {
    expect(M.TEXT[lang].doubt).toEqual(DOUBT_WORDS[lang]);
  });
});
