import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";

const require = createRequire(import.meta.url);
const M = require("../../extension/match.js");

const ROOT = path.resolve(__dirname, "../..");
// data.js is `globalThis.OWED_DATA = {...};` — read it as JSON so the test sees exactly what ships.
const DATA = JSON.parse(fs.readFileSync(path.join(ROOT, "extension/data.js"), "utf8").replace(/^[\s\S]*?globalThis\.OWED_DATA = /, "").replace(/;\s*$/, ""));
const INDEX = M.buildIndex(DATA);

describe("extension data", () => {
  it("adds up to the numbers the site shows (index.json Confirmed totals)", () => {
    const live = JSON.parse(fs.readFileSync(path.join(ROOT, "public-data/live/index.json"), "utf8"));
    expect(DATA.fileDate).toBe(live.fileDate);
    expect(DATA.count).toBe(live.totals.confirmed.orgsWithCash);
    expect(Math.round(DATA.total * 100)).toBe(Math.round(live.totals.confirmed.dollars * 100));
  });
  it("has no network access or storage in the shipped scripts", () => {
    for (const f of ["content.js", "match.js"]) {
      const src = fs.readFileSync(path.join(ROOT, "extension", f), "utf8");
      expect(src).not.toMatch(/\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|localStorage|chrome\.storage|eval\s*\(|import\s*\(/);
    }
  });
  it("asks for no permissions and runs only on the four listed sites", () => {
    const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "extension/manifest.json"), "utf8"));
    expect(manifest.manifest_version).toBe(3);
    expect(manifest.permissions).toBeUndefined();
    expect(manifest.host_permissions).toBeUndefined();
    expect(manifest.background).toBeUndefined();
    expect(manifest.content_scripts[0].matches).toHaveLength(4);
  });
});

describe("the download", () => {
  it("is the same code and data as extension/ (run scripts/extension/build-data.mjs and pack.mjs after any change)", () => {
    for (const f of ["manifest.json", "data.js", "match.js", "content.js"]) {
      const inZip = execFileSync("unzip", ["-p", path.join(ROOT, "public/owed-extension.zip"), `owed-extension/${f}`]).toString();
      expect(inZip, f).toBe(fs.readFileSync(path.join(ROOT, "extension", f), "utf8"));
    }
  });
});

describe("matching", () => {
  it("normalizes punctuation, case and Inc", () => {
    expect(M.normalizeName("Electronic Frontier Foundation, Inc.")).toBe(M.normalizeName("ELECTRONIC FRONTIER FOUNDATION INC"));
    expect(M.normalizeName("A & B Club")).toBe("A AND B CLUB");
  });
  it("parses an EIN with or without the dash", () => {
    expect(M.parseEin("EIN: 04-3091431")).toBe("043091431");
    expect(M.parseEin("no number here")).toBe("");
  });
  it("finds a group by EIN and reports none for an unknown one", () => {
    expect(M.lookupEin(INDEX, "043091431").kind).toBe("match");
    expect(M.lookupEin(INDEX, "200049703").kind).toBe("none");
  });
  it("matches a row by property ID first, then by name, and ignores a stranger", () => {
    const g = DATA.groups["043091431"];
    expect(M.lookupRow(INDEX, ["whatever"], `x ${g.ids[0]} y`).via).toBe("property");
    expect(M.lookupRow(INDEX, [g.n], `no ids ${g.c}`).via).toBe("name");
    expect(M.lookupRow(INDEX, [g.n], "no ids, other city").kind).toBe("none");
    expect(M.lookupRow(INDEX, ["Quiet Harbor Example Club"], "1000000001").kind).toBe("none");
  });
  it("builds kit links for English and Spanish", () => {
    expect(M.kitUrl("en", "043091431")).toBe("https://owed-ashen.vercel.app/check/packet?org=043091431");
    expect(M.kitUrl("es", "043091431")).toBe("https://owed-ashen.vercel.app/es/check/packet?org=043091431");
  });
});

function readFixture(file: string): string {
  return fs.readFileSync(path.join(ROOT, "extension/test-data", file), "utf8");
}

// The two local results fixtures use plain table cells and only &amp; in cell text.
function fixtureRows(file: string) {
  const body = readFixture(file).match(/<tbody>([\s\S]*?)<\/tbody>/)![1];
  return [...body.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map(([, markup]) => ({
    cells: [...markup.matchAll(/<td>([^<]*)<\/td>/g)].map(([, text]) => text.replaceAll("&amp;", "&").trim()),
    text: markup.replace(/<[^>]*>/g, "").replaceAll("&amp;", "&"),
  }));
}

describe("matching saved extension fixtures", () => {
  it.each([
    { file: "propublica-matched.html", ein: "043091431", kind: "match" },
    { file: "propublica-unmatched.html", ein: "200049703", kind: "none" },
  ])("reads the printed EIN in $file and returns $kind", ({ file, ein, kind }) => {
    const metadata = readFixture(file).match(/<ul class="basic-org-metadata[^"]*">([\s\S]*?)<\/ul>/)![1];
    const parsed = M.parseEin(metadata);
    expect(parsed).toBe(ein);
    expect(M.lookupEin(INDEX, parsed)).toMatchObject({ kind, ein });
  });

  it("prioritizes the Controller property ID when cell text is separated", () => {
    const [known] = fixtureRows("sco-results.html");
    expect(M.lookupRow(INDEX, known.cells, known.cells.join(" "))).toMatchObject({
      kind: "match",
      via: "property",
      ein: "043091431",
      propertyId: known.cells[3],
    });
  });

  it("ignores the Controller's unknown row", () => {
    const [, unknown] = fixtureRows("sco-results.html");
    expect(M.lookupRow(INDEX, unknown.cells, unknown.text)).toEqual({ kind: "none" });
  });

  it.fails("recognizes the Controller property ID in the saved row's textContent", () => {
    // Known issue in docs/gf/CODEX-EXT-REVIEW.md: adjacent table cells have no text separator.
    const [known] = fixtureRows("sco-results.html");
    expect(M.lookupRow(INDEX, known.cells, known.text)).toMatchObject({
      kind: "match",
      via: "property",
      ein: "043091431",
      propertyId: known.cells[3],
    });
  });

  it("matches the Registry's name and city and ignores the unknown row", () => {
    const [known, unknown] = fixtureRows("rct-results.html");
    expect(M.lookupRow(INDEX, known.cells, known.text)).toMatchObject({
      kind: "match",
      via: "name",
      ein: "043091431",
    });
    expect(M.lookupRow(INDEX, unknown.cells, unknown.text)).toEqual({ kind: "none" });
  });

  it("uses an explicit EIN ahead of a name match and retains the leading zero", () => {
    const [known] = fixtureRows("rct-results.html");
    expect(M.lookupRow(INDEX, known.cells, `${known.text} EIN: 04-3091431`)).toMatchObject({
      kind: "match",
      via: "ein",
      ein: "043091431",
    });
  });

  it("rejects a Registry row with the same name in a different city", () => {
    const [known, unknown] = fixtureRows("rct-results.html");
    const otherCity = unknown.cells[1];
    const text = known.text.replace(known.cells[1], otherCity);
    expect(M.lookupRow(INDEX, [known.cells[0], otherCity, known.cells[2]], text)).toEqual({ kind: "none" });
  });

  it.fails("rejects a different Registry city whose name starts with the indexed city", () => {
    // Known issue in docs/gf/CODEX-EXT-REVIEW.md: the matcher accepts a substring of the row as the city.
    const [known] = fixtureRows("rct-results.html");
    const otherCity = `${known.cells[1]} Heights`;
    const text = known.text.replace(known.cells[1], otherCity);
    expect(M.lookupRow(INDEX, [known.cells[0], otherCity, known.cells[2]], text)).toEqual({ kind: "none" });
  });
});
