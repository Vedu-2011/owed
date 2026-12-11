import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import ClaimPage from "@/app/claim/page";
import { NEEDS, STEPS } from "@/components/claim/content";
import { SAFETY_LINE as FOOTER_SAFETY_LINE } from "@/components/site-footer";

const sources = readFileSync(fileURLToPath(new URL("../../docs/SOURCES.md", import.meta.url)), "utf8");
const html = renderToStaticMarkup(<ClaimPage />);
const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1].replaceAll("&amp;", "&"));
const text = html.replace(/<[^>]+>/g, " ").replaceAll("&#x27;", "'").replaceAll("&quot;", '"');

describe("/claim page", () => {
  it("renders one h1 and exactly three steps", () => {
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(STEPS).toHaveLength(3);
    const steps = html.match(/<ol[^>]*aria-label="Three steps"[^>]*>([\s\S]*?)<\/ol>/);
    expect(steps).not.toBeNull();
    expect(steps?.[1].match(/<h3/g)).toHaveLength(3);
  });

  it("shows the what-you'll-need list", () => {
    expect(text).toContain("What you'll need");
    for (const item of NEEDS) expect(text).toContain(item);
  });

  it("offers a printable checklist with a tick box for each thing you need (judges3 #10)", () => {
    expect(html).toContain('data-testid="print-checklist"');
    expect(text).toContain("Print this checklist");
    expect(html.match(/☐/g)).toHaveLength(STEPS.length + NEEDS.length);
  });

  it("links to the State's own claim site", () => {
    expect(hrefs).toContain("https://claimit.ca.gov/");
  });

  it("gets the rules-file safety line from the shared footer, word for word", () => {
    expect(FOOTER_SAFETY_LINE).toBe(
      "Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone to claim.",
    );
  });

  it("uses only https links that are listed in docs/SOURCES.md", () => {
    expect(hrefs.length).toBeGreaterThan(0);
    for (const href of hrefs) {
      expect(href.startsWith("https://"), href).toBe(true);
      expect(sources.includes(href), `${href} missing from SOURCES.md`).toBe(true);
    }
  });

  it("has no phone numbers, emails or AI-sounding words", () => {
    expect(text).not.toMatch(/\(?\d{3}\)?[ .-]\d{3}-\d{4}/);
    expect(text).not.toMatch(/[\w.]+@[\w.]+\.\w+/);
    expect(text.toLowerCase()).not.toMatch(/unlock|seamless|empower|leverage|journey|delve|robust|ai-powered|!/);
  });
});
