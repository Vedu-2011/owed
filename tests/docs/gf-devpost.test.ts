// Checks the Global FinTech Devpost text: filled from the data files, no placeholder left, every dollar figure traced,
// AI disclosure on the first screen, "not a person" next to the accuracy figures, paste file under the limit.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { aiHelp, buildDevpost, buildDevpostLong, buildPaste, buildValues, range95 } from "../../docs/gf/fill";

const ROOT = process.cwd();
const read = (p: string) => readFileSync(path.join(ROOT, p), "utf8");
const body = (t: string) => t.slice(t.indexOf("-----\n") + 6, t.lastIndexOf("\n-----"));

describe("docs/gf/DEVPOST.md", () => {
  const filled = buildDevpost();
  const text = body(filled);
  it("is exactly what the fill script makes from the template and the data files (re-run: node docs/gf/fill.ts)", () => {
    expect(read("docs/gf/DEVPOST.md")).toBe(filled);
    expect(read("docs/gf/DEVPOST-PASTE.md")).toBe(buildPaste());
    expect(read("docs/gf/DEVPOST-LONG.md")).toBe(buildDevpostLong());
  });
  it("has no placeholder or typed-in marker left", () => {
    expect(filled).not.toMatch(/\{\{|\}\}|\[IF |\[PAGE|\[VEDHANTH/);
    expect(buildDevpostLong()).not.toContain("[VEDHANTH");
  });
  it("headline numbers equal the live index to the cent", () => {
    const idx = JSON.parse(read("public-data/live/index.json"));
    expect(text).toContain(`$${Number(idx.totals.confirmed.cents).toLocaleString("en-US", { minimumFractionDigits: 2 })}`);
    expect(text).toContain(`**${idx.totals.confirmed.orgsWithCash}**`);
  });
  it("every dollar figure is one the fill script computed from a data file", () => {
    const vals = buildValues();
    const known = new Set([...(Object.values(vals).join(" ").match(/\$[\d,]+(?:\.\d+)?/g) ?? []), `$${vals["totals.confirmed.cents"]}`]);
    const stray = (text.match(/\$[\d,]+(?:\.\d+)?/g) ?? []).filter((d) => !known.has(d));
    expect(stray).toEqual([]);
  });
  it("puts Before / Built for this competition and the AI line on the first screen", () => {
    const first = text.slice(0, 3000);
    expect(first).toContain("**Before this competition:**");
    expect(first).toContain("**Built for this competition");
    expect(first).toMatch(/\*\*AI:\*\*/);
  });
  it("says 'two AI reviewers, not a person' with a range next to every accuracy figure", () => {
    expect(text).toMatch(/\d+ of \d+ right, \d+ wrong\*\* \(two AI reviewers, not a person\)/);
    expect(text).toMatch(/95% range \d+\.\d% to \d+\.\d%/);
  });
  it("gives every checked-pairs row in the results table a count and a computed 95% range", () => {
    for (const t of [text, body(buildDevpostLong())]) {
      const row = (name: string) => t.split("\n").find((l) => l.startsWith(`| ${name}`)) ?? "";
      expect(row("Accuracy")).toContain(`95% range ${range95(100, 100).low} to 100%`);
      expect(row("Accuracy")).toContain(`287 decided pairs (${range95(287, 287).low} to 100%)`);
      expect(row("Second state, Oklahoma")).toContain(`99 of 100 pairs right, 0 wrong, 1 unsure (95% range ${range95(99, 100).low} to ${range95(99, 100).high})`);
      expect(row("Floor")).toMatch(/holds only about 17% of .*first check \(303 pairs, 3\.5% to 23\.5%\); a bigger second check \(1,873 pairs\) found about 20% \(13% to 25%\)\. AI reviewers, 95% ranges/);
    }
    expect([range95(100, 100).low, range95(287, 287).low, range95(99, 100).low, range95(99, 100).high]).toEqual(["96.3%", "98.7%", "94.6%", "99.8%"]);
  });
  it("states the plain name search fairly: what it finds, what it adds, and that most extras were not proven wrong", () => {
    const b = JSON.parse(read("analysis/baseline/results.json"));
    const row = text.split("\n").find((l) => l.startsWith("| Plain name search")) ?? "";
    expect(row).toContain(`${b.part1.foundGroups} of Owed's ${b.part1.groups} groups (${((b.part1.foundDollars / b.part1.dollars) * 100).toFixed(1)}% of the dollars)`);
    expect(row).toContain(`Owed adds ${b.part1.missedGroups}`);
    expect(row).toContain(`${b.part2.extraProperties.toLocaleString("en-US")} more properties`);
    const cat = (id: string) => b.part2.categories.find((c: { category: string }) => c.category === id).properties;
    expect(row).toContain(`${cat("published_for_other_group") + cat("name_shared_by_several_groups")} hit a wrong group or shared name`);
    expect(row).toContain("not proven wrong");
  });
  it("says the same thing about AI in DISCLOSURE.md, both write-ups and the AI box", () => {
    const said = aiHelp();
    expect(said).toMatch(/^Claude Code \(Anthropic\) wrote the app code for this event.*Codex \(OpenAI\) wrote some of the Chrome extension's tests/);
    expect(read("docs/gf/DISCLOSURE.md").replace(/\*\*/g, "")).toContain(said);
    for (const t of [text, buildDevpostLong(), buildPaste().split("## Field: AI disclosure")[1]]) expect(t).toContain(said);
  });
  it("says one hospital holds most of the Oklahoma money, and offers the Chrome extension in the 60-second box", () => {
    expect(text.split("\n").find((l) => l.startsWith("| Second state, Oklahoma"))).toContain("one hospital holds 70% of it");
    expect(text.slice(text.indexOf("### Try it"), text.indexOf("### Results"))).toContain("https://owed-ashen.vercel.app/extension");
  });
  it("mentions the public look-alike honestly and never claims 'first'", () => {
    expect(text).toContain("Owed is not the first");
    expect(text).toContain("github.com/zaydmulani09/ca-unclaimed-nonprofits");
    expect(text).toContain("New York State");
    expect(text).not.toMatch(/the first (tool|app|checker)/i);
  });
  it("keeps the safety lines and the finder-ceiling wording", () => {
    expect(text).toContain("Not financial or legal advice");
    expect(text).toContain("Never pay anyone to claim");
    expect(text).toMatch(/Up to \$[\d,.]+ in fees" is a ceiling/);
  });
  it("is 600–900 words, with the offer checker after the top block and the /research link and recall floor stated", () => {
    const words = text.trim().split(/\s+/).length;
    expect(words).toBeGreaterThanOrEqual(600);
    expect(words).toBeLessThanOrEqual(900);
    expect(text.indexOf("**Judge's map:**")).toBeLessThan(text.indexOf("## Creativity & Innovation"));
    expect(text).toContain("/research");
    expect(text).toMatch(/holds only about 17% of the real matches I can find in my first check/);
  });
  it("opens with the builder line, the why line, the 60-second box, the results table and the judge's map, in that order", () => {
    const order = ["Why this is fintech", "One group holds", "**Why I built it:**", "### Try it in 60 seconds", "### Results", "**Judge's map:**"].map((m) => text.indexOf(m));
    expect(order.every((i) => i >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    for (const k of ["Creativity", "Execution", "Practical Impact", "Presentation"]) expect(text).toContain(`**${k}`);
    expect(text).toContain("Oklahoma");
  });
  it("uses the four rubric names as the main headings, word for word, in order, and opens with a person and an action", () => {
    const heads = [...text.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
    const rubric = ["Creativity & Innovation", "Execution & Functionality", "Practical Impact & Relevance", "Presentation & Clarity"];
    expect(heads.filter((h) => rubric.includes(h))).toEqual(rubric);
    for (const t of [text, body(buildDevpostLong())]) expect(t.slice(0, 900)).toMatch(/The treasurer of Somis Christian Community Church in Simi Valley can open Owed/);
    expect(text.slice(0, 80)).toContain("Aiming for: Best Practical Impact");
    expect(buildDevpostLong()).toContain("## Presentation & Clarity");
  });
  it("has a tagline with the real number, and its pictures (the GIF + four cuts here, all seven in the long one) exist", () => {
    const vals = buildValues();
    expect(filled).toContain(`${vals["tagline.money"]} held for ${vals["totals.confirmed.orgsWithCash"]} nonprofits: find yours, claim it free`);
    const long = buildDevpostLong();
    const short = ["07-core-action.gif", "02-check-verdict.png", "04-insights.png", "05-proof.png", "06-found-money.png"];
    for (const n of short) expect(text).toContain(`docs/gf/writeup/${n}`);
    for (const n of [...short, "01-home.png", "03-claim-packet.png"]) {
      expect(long).toContain(`docs/gf/writeup/${n}`);
      expect(existsSync(path.join(ROOT, `docs/gf/writeup/${n}`))).toBe(true);
    }
  });
  it("keeps the experts section honest: no names and no endorsement", () => {
    expect(text).toContain("## What experts told me, and what I changed");
    expect(text).toContain("nothing here is an endorsement");
  });
  it("has no email or phone number", () => {
    expect(text).not.toMatch(/@|\b\d{3}[-. ]\d{3}[-. ]\d{4}\b/);
  });
});

describe("docs/gf/DEVPOST-PASTE.md", () => {
  const paste = read("docs/gf/DEVPOST-PASTE.md");
  it("has the Devpost fields and a tagline of 60 characters or fewer", () => {
    for (const f of ["Project name", "Tagline", "About the project", "Built with", "Try-it links", "Prize picks", "Image gallery"]) {
      expect(paste).toContain(`## Field: ${f}`);
    }
    const tag = paste.match(/## Field: Tagline[^\n]*\n(.+)\n/)?.[1] ?? "";
    expect(tag.length).toBeGreaterThan(0);
    expect(tag.length).toBeLessThanOrEqual(60);
  });
  it("keeps the About text under 13,000 characters and free of html comments", () => {
    expect(body(paste).length).toBeLessThan(13000);
    expect(paste).not.toContain("<!--");
  });
});
