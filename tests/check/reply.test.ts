import { describe, expect, it } from "vitest";
import { buildReply, replyKind, replyWordsFor } from "@/lib/check/reply";
import { checkOffer } from "@/lib/check/rules";

describe("replyKind", () => {
  it("fair fee is fair", () => expect(replyKind(checkOffer({ amount: 1000, fee: 8, feeUnit: "pct" }))).toBe("fair"));
  it("fee over 10% is overCap", () => expect(replyKind(checkOffer({ amount: 1000, fee: 25, feeUnit: "pct" }))).toBe("overCap"));
  it("a ticked scam sign is scam", () => expect(replyKind(checkOffer({ amount: 1000, fee: 5, feeUnit: "pct", flags: { upfront: true } }))).toBe("scam"));
  it("nothing typed is fair (a plain decline)", () => expect(replyKind(checkOffer({}))).toBe("fair"));
});

describe("buildReply", () => {
  it("says no thank you and claims free from the State", () => {
    const t = buildReply("fair", "en", false)!;
    expect(t).toContain("No thank you");
    expect(t).toContain("claim directly from the State of California, which is free");
    expect(t).not.toContain("property ID");
    expect(t).not.toContain("§1582");
  });
  it("adds the property-ID line only when asked", () => {
    expect(buildReply("fair", "en", true)).toContain("State property ID");
    expect(buildReply("fair", "es", true)).toContain("número de propiedad");
  });
  it("over-cap variant names the 10% law", () => {
    expect(buildReply("overCap", "en", false)).toContain("10%");
    expect(buildReply("overCap", "es", false)).toContain("§1582");
  });
  it("scam has no letter and never names a reporting office", () => {
    expect(buildReply("scam", "en", true)).toBeNull();
    const w = replyWordsFor("en");
    expect(`${w.scamTitle} ${w.scamBody}`).not.toMatch(/report|FTC|attorney/i);
  });
  it("Spanish reply is in Spanish and has placeholders, not real names", () => {
    const t = buildReply("fair", "es", true)!;
    expect(t).toContain("No, gracias");
    expect(t).toContain("[Su nombre]");
  });
});
