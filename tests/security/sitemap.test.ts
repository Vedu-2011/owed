import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { readIndex } from "@/lib/ui/data";
import { SITE_URL } from "@/lib/ui/site-url";

describe("sitemap.xml", () => {
  const paths = sitemap().map((s) => s.url.slice(SITE_URL.length) || "/");

  it("lists each page once, with the full address", () => {
    for (const s of sitemap()) expect(s.url.startsWith(SITE_URL)).toBe(true);
    expect(new Set(paths).size).toBe(paths.length);
    expect(paths).toEqual(expect.arrayContaining(["/", "/es", "/privacy", "/es/privacy", `/org/${readIndex().orgs[0].ein}`]));
  });
  it("lists only pages that exist in the app folder", () => {
    for (const p of paths) {
      const folder = p.replace(/\/org\/[^/]+$/, "/org/[ein]").replace(/^\/place\/[^/]+$/, "/place/[slug]");
      expect(existsSync(path.join(process.cwd(), "app", folder, "page.tsx")), p).toBe(true);
    }
  });
  it("leaves out private, printed and machine pages", () => {
    for (const p of paths) expect(p).not.toMatch(/label|\/api|notice|packet|csv|download/);
  });
});

describe("canonical address", () => {
  it("every page inherits its own path as the canonical one", () => {
    // Read as text: the layout loads fonts, which only the real build can do.
    expect(readFileSync(path.join(process.cwd(), "app/layout.tsx"), "utf8")).toContain('alternates: { canonical: "./" }');
  });
});
