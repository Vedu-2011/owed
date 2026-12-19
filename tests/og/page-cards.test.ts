import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import path from "node:path";
import { pageCard, type PageCardData, type PageKey } from "@/app/_og/page-cards";
import { loadPageCardData } from "@/app/_og/load";
import sitemap, { EN_PAGES, ES_PAGES } from "@/app/sitemap";

const DATA: PageCardData = {
  nonprofitsChecked: 205183,
  ca: { groups: 487, properties: 782, cash: 3977248.02, fileDate: "2026-12-16" },
  research: { orgs: 205183, confirmedOrgs: 487, rate: 487 / 205183, fileDate: "2026-12-16" },
  ok: { orgs: 165, dollars: 387614.27, fileDate: "2026-10-29" },
};
const EMPTY: PageCardData = { nonprofitsChecked: null, ca: null, research: null, ok: null };
const PAGES: PageKey[] = ["check", "insights", "research", "explore", "ok"];

describe("per-page share cards", () => {
  it("shows the real numbers from the data", () => {
    expect(pageCard("check", DATA, "en").amount).toBe("205,183");
    expect(pageCard("insights", DATA, "en").amount).toBe("$3,977,248");
    expect(pageCard("insights", DATA, "en").line).toContain("487");
    expect(pageCard("research", DATA, "en").amount).toBe("1 in 421");
    expect(pageCard("explore", DATA, "en").amount).toBe("782");
    expect(pageCard("ok", DATA, "en").amount).toBe("$387,614");
    expect(pageCard("ok", DATA, "en").badge).toBe("Data from October 29, 2026");
  });

  it("every card says Owed is not the State and claiming is free, in both languages", () => {
    for (const p of PAGES) {
      expect(pageCard(p, DATA, "en").foot).toMatch(/not the State.*free.*Never pay/);
      expect(pageCard(p, DATA, "es").foot).toMatch(/no es el Estado.*gratis.*Nunca/);
      expect(pageCard(p, DATA, "es").badge).toMatch(/^Datos del /);
    }
  });

  it("falls back to plain words with no number when a data file is missing", () => {
    for (const p of PAGES) {
      const card = pageCard(p, EMPTY, "en");
      expect(card.amount).toBe("");
      expect(card.line.length).toBeGreaterThan(5);
      expect(card.alt).toMatch(/^Owed: /);
    }
  });

  it("reads the published data without throwing", () => {
    const data = loadPageCardData();
    expect(data).toHaveProperty("ca");
    expect(data.ok?.dollars ?? 1).toBeGreaterThan(0);
  });
});

describe("share card routes", () => {
  const routes = ["check", "insights", "research", "explore", "ok", "es/check", "es/insights", "es/research", "es/explore"];
  for (const r of routes) {
    it(`/${r} renders a PNG card`, async () => {
      expect(existsSync(path.join(process.cwd(), "app", r, "opengraph-image.tsx"))).toBe(true);
      const mod = await import(`@/app/${r}/opengraph-image`);
      expect(mod.size).toEqual({ width: 1200, height: 630 });
      expect(mod.alt).toMatch(/^Owed: /);
      const res: Response = mod.default();
      const buf = Buffer.from(await res.arrayBuffer());
      expect(buf.subarray(1, 4).toString()).toBe("PNG");
    }, 120000);
  }
});

describe("sitemap", () => {
  it("lists English and Spanish pages and never /label", () => {
    const urls = sitemap().map((e) => e.url);
    expect(urls).toHaveLength(EN_PAGES.length + ES_PAGES.length);
    expect(urls.some((u) => u.endsWith("/es/research"))).toBe(true);
    expect(urls.some((u) => u.includes("/label"))).toBe(false);
  });
  it("every listed page exists in app/", () => {
    for (const p of [...EN_PAGES, ...ES_PAGES]) expect(existsSync(path.join(process.cwd(), "app", p, "page.tsx"))).toBe(true);
  });
});
