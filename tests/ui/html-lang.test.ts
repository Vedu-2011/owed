import { describe, expect, it } from "vitest";
import { HTML_LANG_SCRIPT, langForPath } from "@/components/html-lang";

describe("page language from the path", () => {
  it("only /es and pages under /es/ are Spanish", () => {
    expect(langForPath("/es")).toBe("es");
    expect(langForPath("/es/org/000000001")).toBe("es");
    expect(langForPath("/")).toBe("en");
    expect(langForPath("/estate")).toBe("en");
    expect(langForPath("/org/000000001")).toBe("en");
  });
  it("the before-paint script uses the same rule", () => {
    const run = (pathname: string) => {
      const doc = { documentElement: { lang: "en" } };
      new Function("document", "location", HTML_LANG_SCRIPT)(doc, { pathname });
      return doc.documentElement.lang;
    };
    for (const p of ["/es", "/es/claim", "/", "/estate", "/how"]) expect(run(p)).toBe(langForPath(p));
  });
});
