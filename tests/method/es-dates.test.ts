import { describe, expect, it } from "vitest";
import { esDateText, esSetName } from "@/components/method/es";

describe("Spanish method page dates", () => {
  it("turns an English date into Spanish", () => {
    expect(esDateText("December 10, 2026")).toBe("10 de diciembre de 2026");
  });
  it("leaves other text alone", () => {
    expect(esDateText("no date here")).toBe("no date here");
  });
  it("names the frozen set in Spanish", () => {
    expect(esSetName("frozen")).toBe("congelado");
  });
});
