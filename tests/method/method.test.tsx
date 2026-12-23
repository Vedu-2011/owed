import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CLAIM_EN } from "@/components/claim/content";
import { CHECKED_ON_ES } from "@/components/claim/dates";
import { CHECKED_ON } from "@/components/claim/content";
import { CLAIM_ES } from "@/components/claim/es";
import { confirmedAccuracy, loadBench, loadFresh, loadStreetFold } from "@/components/method/bench";
import { METHOD_EN } from "@/components/method/content";
import { loadCredits } from "@/components/method/credits";
import { METHOD_ES } from "@/components/method/es";
import { ALL_FACTS, NOTES } from "@/components/method/facts";
import { MethodPage } from "@/components/method/MethodPage";

const root = fileURLToPath(new URL("../..", import.meta.url));
const read = (rel: string) => readFileSync(path.join(root, rel), "utf8");
const fixture = path.join(root, "tests/method/fixtures/bench-results.json");
const credits = loadCredits();
const bench = loadBench(fixture);

// Numbers the law note names on purpose: CCP section 1500, the Uniform Law Commission acts of 1995 and 1981, the Orth email date (Dec 22, 2026). Checked by hand against the linked pages.
const LAW_NOTE_NUMBERS = "1500 1501 1995 1981 22 2026";
const cited = [NOTES.controller, NOTES.irs, NOTES.spec, NOTES.plan, "docs/CREDITS.md"].map(read).join("\n") + `\n${LAW_NOTE_NUMBERS}`;
const fixtureText = readFileSync(fixture, "utf8");

const pageText = (html: string) =>
  html.replace(/<[^>]+>/g, " ").replaceAll("&#x27;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&");

const numbersIn = (text: string) => [...text.matchAll(/\d[\d,]*(?:\.\d+)?/g)].map((m) => m[0].replace(/,$/, ""));

const pages = {
  en: renderToStaticMarkup(<MethodPage bench={null} credits={credits} />),
  es: renderToStaticMarkup(<MethodPage t={METHOD_ES} lang="es" bench={null} credits={credits} />),
  enBench: renderToStaticMarkup(<MethodPage bench={bench} credits={credits} />),
  esBench: renderToStaticMarkup(<MethodPage t={METHOD_ES} lang="es" bench={bench} credits={credits} />),
};

describe("/method facts", () => {
  it("has a citation for every number about the two files", () => {
    expect(ALL_FACTS.length).toBeGreaterThan(10);
    for (const f of ALL_FACTS) expect(read(f.file), `${f.value} in ${f.file}`).toContain(f.check);
  });

  it("every number on the page appears in a cited source file (or the bench results)", () => {
    for (const [name, html] of Object.entries(pages)) {
      // The only computed number is the share right (right ÷ shown), which the test adds from the same results file.
      const source = name.endsWith("Bench") ? `${cited}\n${fixtureText}\n${bench ? confirmedAccuracy(bench) : ""}` : cited;
      for (const n of numbersIn(pageText(html))) {
        expect(source, `${n} on the ${name} page`).toContain(n);
      }
    }
  });

  it("shows the why line in both languages, with the State's total only as SOURCES.md quotes it", () => {
    const billions = read("docs/SOURCES.md").match(/“more than \$(\d+) billion in unclaimed property/)?.[1];
    expect(billions).toBeTruthy();
    expect(METHOD_EN.law.whySlot).toContain(`more than $${billions} billion`);
    expect(METHOD_ES.law.whySlot).toContain(`más de ${billions} mil millones de dólares`);
    expect(pageText(pages.en)).toContain(METHOD_EN.law.whySlot);
    expect(pageText(pages.es)).toContain(METHOD_ES.law.whySlot);
    for (const html of Object.values(pages)) expect(html).not.toContain("[VEDHANTH");
  });

  it("says the pending note until bench results exist, and never shows a score then", () => {
    expect(pageText(pages.en)).toContain("The full result is not on this page yet.");
    expect(pageText(pages.en)).not.toContain("Owed said Confirmed");
    expect(pageText(pages.es)).toContain(METHOD_ES.benchPending);
  });

  it("shows the score and every miss when results exist", () => {
    const text = pageText(pages.enBench);
    expect(text).toContain("right 60 times: 98.4%");
    expect(text).toContain("Pair F-017: Owed said Confirmed; the label says different group.");
    expect(text).not.toContain("The full result is not on this page yet");
  });

  it("the real bench/results.json is valid, says 11 of 13, and the page tells who labeled and that it was scored before the fix", () => {
    const real = loadBench(path.join(root, "bench/results.json"));
    expect(real).not.toBeNull();
    expect(real).toMatchObject({ confirmedShown: 13, confirmedRight: 11, context: { scoredBeforeFix: true } });
    const en = pageText(renderToStaticMarkup(<MethodPage bench={real} credits={credits} />));
    expect(en).toContain("was right 11 times: 84.6%");
    expect(en).toContain("Two blind Claude reviewers (not a person)");
    expect(en).toContain("57.8% to 95.7%");
    expect(en).toContain("taken before a fix");
    const es = pageText(renderToStaticMarkup(<MethodPage t={METHOD_ES} lang="es" bench={real} credits={credits} />));
    expect(es).toContain("no una persona");
    expect(es).toContain("antes de corregir");
  });

  it("the real results file also holds the new test, and the page shows both with plain wording", () => {
    const real = path.join(root, "bench/results.json");
    const fresh = loadFresh(real);
    expect(fresh).toMatchObject({ pairs: 176, afterFix: true, confirmed: { shown: 150, right: 147, different: 0, cantTell: 3 }, likely: { shown: 26, right: 16, different: 2, cantTell: 8 } });
    expect(fresh!.confirmed.right + fresh!.confirmed.different + fresh!.confirmed.cantTell).toBe(fresh!.confirmed.shown);
    const en = pageText(renderToStaticMarkup(<MethodPage bench={loadBench(real)} fresh={fresh} credits={credits} />));
    expect(en).toContain("New test, after the fix");
    expect(en).toContain("Earlier test, before the fix");
    expect(en).toContain("147 of 150 pairs were the same group (98.0%)");
    expect(en).toContain("100.0% were right (95% range 97.5% to 100.0%)");
    expect(en).toContain("not a random sample of all Likely");
    expect(en).toContain("was right 11 times: 84.6%");
    expect(en).toContain("These same pairs were not scored again");
    expect(en).toContain("Two new blind Claude reviewers (not a person)");
    const es = pageText(renderToStaticMarkup(<MethodPage t={METHOD_ES} lang="es" bench={loadBench(real)} fresh={fresh} credits={credits} />));
    expect(es).toContain("Prueba nueva, después de la corrección");
    expect(es).toContain("no una persona");
  });

  it("the real results file holds the street fold check, and both pages show it in plain words", () => {
    const real = path.join(root, "bench/results.json");
    const sf = loadStreetFold(real);
    expect(sf).toMatchObject({ newConfirmed: 145, checked: 120, same: 119, different: 0, cantTell: 1, reviewers: 2 });
    const en = pageText(renderToStaticMarkup(<MethodPage bench={loadBench(real)} fresh={loadFresh(real)} streetFold={sf} credits={credits} />));
    expect(en).toContain("Street fold (December 11, 2026)");
    expect(en).toContain("That moved 145 more properties up to Confirmed");
    expect(en).toContain("119 same group, 0 different, 1 could not be called");
    const es = pageText(renderToStaticMarkup(<MethodPage t={METHOD_ES} lang="es" bench={loadBench(real)} fresh={loadFresh(real)} streetFold={sf} credits={credits} />));
    expect(es).toContain("Unificación de calles");
    expect(es).toContain("119 el mismo grupo, 0 distinto");
    const none = pageText(renderToStaticMarkup(<MethodPage bench={loadBench(real)} fresh={loadFresh(real)} credits={credits} />));
    expect(none).not.toContain("Street fold");
  });

  it("ignores a street fold block whose counts do not add up", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "sf-"));
    const file = path.join(dir, "r.json");
    const real = JSON.parse(readFileSync(path.join(root, "bench/results.json"), "utf8"));
    writeFileSync(file, JSON.stringify({ ...real, streetFold: { ...real.streetFold, same: 100 } }));
    expect(loadStreetFold(file)).toBeNull();
    writeFileSync(file, JSON.stringify({ ...real, streetFold: undefined }));
    expect(loadStreetFold(file)).toBeNull();
  });

  it("every number on the real two-test page appears in a cited source or the results file", () => {
    const real = path.join(root, "bench/results.json");
    // The validation report and the larger recall report are cited sources too: the which-check-backs-which-claim table shows the recall range.
    const source = `${cited}\n${readFileSync(real, "utf8")}\n${read("public-data/live/download/VALIDATION.md")}\n${read("analysis/recall-v2/REPORT.md")}\n${confirmedAccuracy(loadBench(real)!)}`;
    for (const [lang, html] of [
      ["en", renderToStaticMarkup(<MethodPage bench={loadBench(real)} fresh={loadFresh(real)} streetFold={loadStreetFold(real)} credits={credits} />)],
      ["es", renderToStaticMarkup(<MethodPage t={METHOD_ES} lang="es" bench={loadBench(real)} fresh={loadFresh(real)} streetFold={loadStreetFold(real)} credits={credits} />)],
    ] as const) {
      for (const n of numbersIn(pageText(html))) expect(source, `${n} on the ${lang} page`).toContain(n);
    }
  });

  it("the history file bench/results-v1.json is the first test, unchanged inside results.json", () => {
    const v1 = JSON.parse(read("bench/results-v1.json"));
    const now = JSON.parse(read("bench/results.json"));
    expect(now.version).toBe(2);
    expect(now.previous).toEqual(v1);
  });

  it("shows no new-test card when the file has none, or when its counts do not add up", () => {
    expect(loadFresh(fixture)).toBeNull();
    expect(loadFresh(path.join(root, "package.json"))).toBeNull();
    const broken = path.join(root, "tests/method/fixtures/bench-fresh-broken.json");
    expect(loadFresh(broken)).toBeNull();
    expect(loadBench(broken)).not.toBeNull();
    // A new block that does not fit the shape must not hide the first test.
    const badShape = path.join(root, "tests/method/fixtures/bench-fresh-badshape.json");
    expect(loadFresh(badShape)).toBeNull();
    expect(loadBench(badShape)).toMatchObject({ confirmedShown: 13, confirmedRight: 11 });
  });

  it("ignores a missing or broken results file", () => {
    expect(loadBench(path.join(root, "tests/method/fixtures/nope.json"))).toBeNull();
    expect(loadBench(path.join(root, "package.json"))).toBeNull();
    expect(loadFresh(path.join(root, "tests/method/fixtures/nope.json"))).toBeNull();
  });
});

describe("/method content", () => {
  const text = pageText(pages.en);
  it("has one h1, and covers files, matching, tiers, exclusions, limits and credits", () => {
    expect(pages.en.match(/<h1/g)).toHaveLength(1);
    for (const h of ["The two files", "How matching works", "The three tiers", "What is not included", "Limits", "Credits"]) {
      expect(text).toContain(h);
    }
    expect(pages.en).toContain('href="/how"');
  });

  it("names what is left out", () => {
    for (const w of ["People", "School districts", "Other states", "current cash balance"]) expect(text).toContain(w);
  });

  it("lists every credit from docs/CREDITS.md", () => {
    expect(credits.groups.length).toBeGreaterThanOrEqual(4);
    expect(credits.built.length).toBeGreaterThan(20);
    for (const g of credits.groups) for (const it of g.items) expect(text).toContain(it.name);
    expect(text).toContain("Next.js");
    expect(text).toContain("Claude Code");
  });

  it("uses only https or site-local links", () => {
    for (const html of [pages.en, pages.es]) {
      for (const m of html.matchAll(/href="([^"]+)"/g)) expect(m[1]).toMatch(/^(https:\/\/|\/)/);
    }
  });
});

function shape(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(shape);
  if (typeof v === "function") return "fn";
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shape(x)]));
  return typeof v === "string" ? "str" : v;
}

describe("Spanish parity", () => {
  it("every English /method key has a Spanish key of the same shape", () => {
    expect(shape(METHOD_ES)).toEqual(shape(METHOD_EN));
  });

  it("every English /claim key has a Spanish key of the same shape", () => {
    expect(shape(CLAIM_ES)).toEqual(shape(CLAIM_EN));
  });

  it("Spanish links and numbers match the English ones", () => {
    const links = (m: typeof METHOD_EN) => [...m.files.flatMap((f) => f.links.map((l) => l.href)), m.howLink.href];
    expect(links(METHOD_ES)).toEqual(links(METHOD_EN));
    expect(CLAIM_ES.sources.map((s) => s.href)).toEqual(CLAIM_EN.sources.map((s) => s.href));
    expect(CLAIM_ES.claimitHome.href).toBe(CLAIM_EN.claimitHome.href);
    const big = (m: typeof METHOD_EN) => numbersIn(m.files.flatMap((f) => f.rows.map((r) => r.value)).join(" ")).filter((n) => n.includes(","));
    expect(big(METHOD_ES)).toEqual(big(METHOD_EN));
  });

  it("the Spanish check-date is the English one (December 5, 2026)", () => {
    expect(CHECKED_ON).toBe("December 5, 2026");
    expect(CHECKED_ON_ES).toBe("5 de diciembre de 2026");
  });

  it("the Spanish pages carry the safety line through the shared footer and mark the language", () => {
    expect(pages.es).toContain('lang="es"');
    expect(pages.es).toContain('lang="en"'); // the English-only credits block
    expect(CLAIM_ES.stepsLabel).not.toBe(CLAIM_EN.stepsLabel);
  });

  it("the Spanish page shows the safety line in Spanish and links to the English page (and back)", () => {
    expect(pages.es).toContain(METHOD_ES.safetyLine);
    expect(pages.en).not.toContain("Nunca le pague");
    expect(pages.es).toContain('href="/method"');
    expect(pages.en).toContain('href="/es/method"');
  });

  it("tells the match rule the way engine/score.ts applies it: city, plus ZIP or street", () => {
    expect(pageText(pages.en)).toContain("the city must match, and so must the ZIP code or the street");
    expect(pageText(pages.en)).not.toContain("Street addresses are not compared");
    expect(pageText(pages.es)).toContain("la ciudad debe coincidir, y también el código postal (ZIP) o la calle");
    expect(pageText(pages.es)).not.toContain("No se comparan las direcciones de calle");
  });

  it("shows the pending note (no score) when the bench has 0 Confirmed shown", () => {
    const zero = renderToStaticMarkup(<MethodPage bench={{ ...bench!, confirmedShown: 0, confirmedRight: 0 }} credits={credits} />);
    expect(pageText(zero)).toContain("The full result is not on this page yet");
    expect(pageText(zero)).not.toMatch(/\d+(\.\d)?%/);
  });
});
