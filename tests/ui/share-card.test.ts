// Share cards (Open Graph images): the amount, the match label and the honest wording, EN + ES. Made-up groups only.
import { describe, expect, it } from "vitest";
import { CARD_WORDS, groupCard, nameSize, shortDate, stateCard } from "@/lib/ui/share-card";
import { madeUpOrg } from "./made-up-org";

describe("groupCard", () => {
  it("shows Confirmed cash with cents, leaves paid and Likely out of the amount", () => {
    const r = madeUpOrg([{ id: "A1", amount: 10.1 }, { id: "A2", amount: 20.2 }, { id: "A3", amount: 99, claim: "paid" }, { id: "B1", amount: 5, tier: "likely" }]);
    expect(groupCard(r, "en", "live")).toEqual({
      kicker: "California's State Controller is holding", amount: "$30.30", joiner: "for", name: "Made Up Booster Club",
      place: "Fabletown, California", badge: "Confirmed match · State file Dec 2, 2026", tone: "green",
      foot: "Claiming is free on the State's site. Never pay anyone to claim.",
    });
  });
  it("labels a Likely-only group as Likely and says 'may be holding'", () => {
    const c = groupCard(madeUpOrg([{ id: "B1", amount: 1234.5, tier: "likely" }]), "en", "live");
    expect(c.kicker).toBe("California's State Controller may be holding");
    expect(c.amount).toBe("$1,234.50");
    expect(c.badge).toBe("Likely match, not proven · State file Dec 2, 2026");
    expect(c.tone).toBe("amber");
  });
  it("shows no amount when it can't tell or everything was paid out", () => {
    const maybe = groupCard(madeUpOrg([{ id: "C1", amount: 500, tier: "cant_tell" }]), "en", "live");
    expect(maybe.amount).toBe("");
    expect(maybe.joiner).toBe("");
    expect(maybe.badge.startsWith("Can't tell yet")).toBe(true);
    const paid = groupCard(madeUpOrg([{ id: "A1", amount: 500, claim: "paid" }]), "es", "live");
    expect(paid.amount).toBe("");
    expect(paid.kicker).toBe("El Estado ya pagó lo que guardaba para");
    expect(paid.badge).toBe("Ya pagado · Archivo del Estado del 2 dic 2026");
  });
  it("says practice data on the made-up sample files", () => {
    const c = groupCard(madeUpOrg([{ id: "A1", amount: 5 }]), "en", "sample");
    expect(c.badge).toBe("Practice data, made-up groups · Confirmed match · State file Dec 2, 2026");
  });
  it("Spanish card", () => {
    const c = groupCard(madeUpOrg([{ id: "A1", amount: 5 }]), "es", "live");
    expect(c.kicker).toBe("El Contralor del Estado de California guarda");
    expect(c.joiner).toBe("para");
    expect(c.badge).toBe("Coincidencia confirmada · Archivo del Estado del 2 dic 2026");
    expect(c.foot).toContain("Nunca le pague");
  });
});

describe("stateCard", () => {
  it("counts Confirmed only, whole dollars, groups with Confirmed cash only", () => {
    const a = madeUpOrg([{ id: "A1", amount: 1000.4 }, { id: "B1", amount: 9999, tier: "likely" }]);
    const b = madeUpOrg([{ id: "A2", amount: 500.3 }]);
    const c = madeUpOrg([{ id: "B2", amount: 700, tier: "likely" }]);
    const card = stateCard([a, b, c], "2026-12-02", "en", "live");
    expect(card.amount).toBe("$1,501");
    expect(card.line).toBe("for 2 California nonprofits");
    expect(card.badge).toBe("Confirmed matches only · State file Dec 2, 2026");
  });
  it("has an honest card when nothing is Confirmed", () => {
    const card = stateCard([madeUpOrg([{ id: "B1", amount: 7, tier: "likely" }])], "2026-12-02", "es", "live");
    expect(card.amount).toBe("");
    expect(card.line).toBe(CARD_WORDS.es.stateEmpty);
  });
});

describe("helpers", () => {
  it("short date has no time-zone shift", () => {
    expect(shortDate("2026-12-02", "en")).toBe("Dec 2, 2026");
    expect(shortDate("2026-01-01", "es")).toBe("1 ene 2026");
  });
  it("longer names get smaller type", () => {
    expect(nameSize("A".repeat(20))).toBeGreaterThan(nameSize("A".repeat(60)));
    expect(nameSize("A".repeat(120))).toBe(34);
  });
  it("EN and ES have the same keys and no email or phone number", () => {
    expect(Object.keys(CARD_WORDS.es).sort()).toEqual(Object.keys(CARD_WORDS.en).sort());
    const all = JSON.stringify(CARD_WORDS);
    expect(all).not.toMatch(/@|\(\d{3}\)|\d{3}-\d{4}/);
  });
  it("a group whose records have no cash amount says 'property (not cash) for', never 'is holding <name>'", () => {
    const c = groupCard(madeUpOrg([{ id: "A1", amount: null }]), "en", "live");
    expect(c.amount).toBe("");
    expect(c.joiner).toBe("property (not cash) for");
    expect(groupCard(madeUpOrg([{ id: "A1", amount: null }]), "es", "live").joiner).toBe("bienes (no dinero en efectivo) para");
  });
});
