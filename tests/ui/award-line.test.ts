import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AWARD_TEXT, AWARD_URL, AwardLine } from "@/components/award-line";

describe("AwardLine", () => {
  it("uses the exact English words and links to the Devpost page", () => {
    const html = renderToStaticMarkup(createElement(AwardLine, { lang: "en" }));
    expect(AWARD_TEXT.en).toBe("Winner: Best Education & Social Impact, BUILD 4 ALL (December 2026)");
    expect(html).toContain("Winner: Best Education &amp; Social Impact, BUILD 4 ALL (December 2026)");
    expect(html).toContain(`href="${AWARD_URL}"`);
  });
  it("uses the exact Spanish words", () => {
    const html = renderToStaticMarkup(createElement(AwardLine, { lang: "es" }));
    expect(html).toContain("Ganador: Mejor Impacto Educativo y Social, BUILD 4 ALL (diciembre de 2026)");
  });
});
