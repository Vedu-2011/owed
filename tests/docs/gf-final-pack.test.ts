import { describe, expect, it } from "vitest";
import { absolutize, BLOB, buildPack, BUILT_WITH, gallery, links, RAW, TAGLINE_MAX, VIDEO_SLOT } from "../../scripts/gf/final-pack.mjs";
import { existsSync, readFileSync } from "node:fs";

describe("final-pack helpers", () => {
  it("turns repo picture and doc paths into GitHub links", () => {
    const out = absolutize("![x](docs/gf/writeup/01-home.png)\nSee docs/gf/DISCLOSURE.md. Sources: docs/SOURCES.md.");
    expect(out).toContain(`![x](${RAW}docs/gf/writeup/01-home.png)`);
    expect(out).toContain(`${BLOB}docs/gf/DISCLOSURE.md.`);
    expect(out).toContain(`${BLOB}docs/SOURCES.md.`);
  });
  it("does not touch links that are already full", () => {
    expect(absolutize("https://owed-ashen.vercel.app/check")).toBe("https://owed-ashen.vercel.app/check");
  });
  it("finds links without trailing punctuation", () => {
    expect(links("Go to https://a.example/x. Or (https://b.example/y).")).toEqual(["https://a.example/x", "https://b.example/y"]);
  });
  it("reads the gallery rows in order", () => {
    const g = gallery("| File | Caption |\n| gallery-cards/01-a.png | One |\n| gallery-cards/02-b.png | Two |");
    expect(g).toEqual([{ file: "docs/gf/gallery-cards/01-a.png", caption: "One" }, { file: "docs/gf/gallery-cards/02-b.png", caption: "Two" }]);
  });
});

describe("the pack", async () => {
  const pack = await buildPack();
  it("has every field in order", () => {
    const order = ["## 1. Project name", "## 2. Elevator pitch", "## 3. Thumbnail", "## 4. About the project", "## 5. Built with", "## 6. \"Try it out\" links", "## 7. Video demo link", "## 8. Image gallery", "## 9. Prize picks", "## 10. Disclosure"];
    const at = order.map((h) => pack.indexOf(h));
    expect(at.every((i) => i >= 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
  });
  it("keeps the tagline within the limit and 12+ real tags", () => {
    const tagline = pack.split("## 2.")[1].split("```")[1].trim();
    expect(tagline.length).toBeLessThanOrEqual(TAGLINE_MAX);
    expect(BUILT_WITH.length).toBeGreaterThanOrEqual(12);
    const pkg = readFileSync("package.json", "utf8");
    for (const [tag, proof] of BUILT_WITH) if (proof.startsWith("package.json")) expect(pkg, tag).toContain(`"${proof.split(" ")[1].replace(";", "")}"`);
    // Every file or folder named as proof is really there, and no tag is listed twice.
    for (const [tag, proof] of BUILT_WITH) for (const p of proof.match(/(?:components|lib|pipeline|extension|tests|docs)\/[\w./-]*/g) ?? []) expect(existsSync(p), `${tag}: ${p}`).toBe(true);
    expect(new Set(BUILT_WITH.map(([t]) => t)).size).toBe(BUILT_WITH.length);
    const list = BUILT_WITH.map(([t]) => t).join(", ");
    for (const f of ["DEVPOST.md", "DEVPOST-PASTE.md", "DEVPOST-LONG.md"]) expect(readFileSync(`docs/gf/${f}`, "utf8"), f).toContain(`${list}\n`);
  });
  it("lists 13 gallery files and the real video link", () => {
    expect(pack.match(/^\| \d+ \| docs\/gf\/gallery-cards\//gm)).toHaveLength(13);
    expect(VIDEO_SLOT).toMatch(/^https:\/\/youtu\.be\/[\w-]{11}$/);
    expect(pack.split("## 7. Video demo link")[1].split("```")[1].trim()).toBe(VIDEO_SLOT);
    expect(pack.split("## 6. ")[1].split("## 7. ")[0]).toContain(VIDEO_SLOT);
    expect(pack).not.toMatch(/YOUTUBE LINK|VIDEO URL|video link slot/i);
  });
  it("has the same video link in every write-up", () => {
    for (const f of ["DEVPOST.md", "DEVPOST-PASTE.md", "DEVPOST-LONG.md"]) {
      const text = readFileSync(`docs/gf/${f}`, "utf8");
      expect([...new Set(text.match(/https:\/\/youtu\.be\/[\w-]+/g))], f).toEqual([VIDEO_SLOT]);
      expect(text, f).not.toMatch(/\[VIDEO URL/);
    }
  });
  it("has no repo-relative picture paths in the About text", () => {
    const about = pack.split("-----\n")[1];
    expect(about).not.toMatch(/\]\(docs\//);
  });
  it("says the voice is his own, never an AI voice", () => {
    expect(pack).toMatch(/I recorded the (video )?voiceover myself/);
    expect(pack).not.toMatch(/voice you hear is AI|Samantha/i);
  });
});
