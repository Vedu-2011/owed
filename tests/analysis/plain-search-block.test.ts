import { describe, expect, it } from "vitest";
import results from "../../analysis/baseline/results.json";
import { plainSearchNumbers } from "../../components/research/PlainSearchBlock";

describe("plainSearchNumbers", () => {
  it("reads the /research numbers straight from results.json", () => {
    const n = plainSearchNumbers("en")!;
    expect(n.found).toBe(results.part1.foundGroups.toLocaleString("en-US"));
    expect(n.groups).toBe("487");
    expect(n.found).toBe("375");
    expect(n.other).toBe("112");
    expect(n.extraProps).toBe(results.part2.extraProperties.toLocaleString("en-US"));
    expect(Number(n.wrong.replace(/,/g, ""))).toBe(results.part2.categories
      .filter((c) => c.category === "name_shared_by_several_groups" || c.category === "published_for_other_group")
      .reduce((s, c) => s + c.properties, 0));
  });

  it("writes Spanish numbers and millions in Spanish", () => {
    const n = plainSearchNumbers("es")!;
    expect(n.extraDollars).toMatch(/millones de dólares$/);
  });
});
