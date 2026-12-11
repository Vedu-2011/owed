import { describe, expect, it } from "vitest";
import { UI_EN, UI_ES } from "@/lib/ui/strings";

describe("Spanish strings for home + group page", () => {
  it("has every English key", () => {
    expect(Object.keys(UI_ES).sort()).toEqual(Object.keys(UI_EN).sort());
  });
  it("keeps the safety line meaning: not the State, free, never pay", () => {
    expect(UI_ES.safetyLine).toMatch(/Owed no es el Estado/);
    expect(UI_ES.safetyLine).toMatch(/gratis/);
    expect(UI_ES.safetyLine).toMatch(/Nunca le pague/);
  });
  it("links stay inside the Spanish pages", () => {
    expect(UI_ES.home).toBe("/es");
    expect(UI_ES.orgBase).toBe("/es/org");
    expect(UI_ES.claimHref).toBe("/es/claim");
  });
  it("language switch maps paths both ways", () => {
    expect(UI_EN.switchLink.href("/org/X-1")).toBe("/es/org/X-1");
    expect(UI_EN.switchLink.href("/")).toBe("/es");
    expect(UI_ES.switchLink.href("/es/org/X-1")).toBe("/org/X-1");
    expect(UI_ES.switchLink.href("/es")).toBe("/");
  });
  it("every tier and claim state has Spanish words", () => {
    for (const k of ["confirmed", "likely", "cant_tell"] as const) expect(UI_ES.tiers[k].title).not.toBe(UI_EN.tiers[k].title);
    expect(UI_ES.claim.pending).toBeTruthy();
    expect(UI_ES.claim.paid).toBeTruthy();
  });
});
