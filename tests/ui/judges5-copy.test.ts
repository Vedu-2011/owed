// Judges round 5 (docs/JUDGE-SWEEP-5.md): small copy fixes on home and the group page, English and Spanish.
import { describe, expect, it } from "vitest";
import { HOME_STRINGS as homeStrings } from "@/lib/ui/home-strings";
import { ORG_STRINGS as orgStrings } from "@/lib/ui/org-strings";
import { scaleFacts, scaleSentence } from "@/lib/ui/scale-line";
import type { SiteScale } from "@/lib/ui/stats";
import { UI_STRINGS as strings } from "@/lib/ui/strings";

const scale: SiteScale = {
  orgLooking: { properties: 10, dollars: 100e6 },
  endsLikeCompany: { properties: 5, dollars: 90e6 },
  proven: { properties: 2, dollars: 1e6, shareOfDollarsPercent: "1.00" },
};

describe("judges5 copy", () => {
  it("the scale line says 'so far … matched', never 'proven' or 'could prove'", () => {
    const en = scaleSentence(scaleFacts(scale, "en"), "en");
    expect(en).toContain("So far, Owed has matched $1M to nonprofits (1.00%).");
    expect(en).not.toMatch(/prove/);
    expect(scaleSentence(scaleFacts(scale, "es"), "es")).toMatch(/Hasta ahora, Owed encontró que \$1\D+ coincide con organizaciones sin fines de lucro/);
  });

  it("the random find says what the State calls it and who sent it, without a double period", () => {
    expect(homeStrings.en.findWhat("Accounts payable", "OAKLEY SALES CORP.")).toBe(
      "What the State calls it: Accounts payable. Sent to the State by OAKLEY SALES CORP.",
    );
    expect(homeStrings.en.findWhat("Checks", "A BANK")).toBe("What the State calls it: Checks. Sent to the State by A BANK.");
    expect(homeStrings.es.findWhat("Cheques", "A BANK.")).toBe("Cómo lo llama el Estado: Cheques. Lo reportó al Estado A BANK.");
  });

  it("home copy no longer leads with PTAs (only a few groups are PTAs)", () => {
    for (const lang of ["en", "es"] as const) {
      expect(homeStrings[lang].whyBody).not.toMatch(/PTA/);
      expect(homeStrings[lang].kindNouns.schools).not.toMatch(/PTA/);
      expect(strings[lang].searchPlaceholder).not.toMatch(/PTA/);
    }
  });

  it("a hidden State street says Owed checked it only when the street counted", () => {
    expect(orgStrings.en.streetHiddenChecked).toBe("Owed checked it; not shown here");
    expect(orgStrings.en.streetHidden).toBe("Not shown on this site");
    expect(orgStrings.es.streetHiddenChecked).toContain("Owed la revisó");
  });
});
