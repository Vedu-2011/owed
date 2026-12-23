import { describe, expect, it } from "vitest";
import { checkOffer, capCents, maxFinderFee, parseMoney, parseNumber, FLAG_KEYS, type OfferInput, type Verdict } from "@/lib/check/rules";
import { SOURCES } from "@/lib/check/sources";
import { findingText, money, WORDS_EN, WORDS_ES } from "@/lib/check/words";
import { existsSync, readFileSync } from "node:fs";

const readIf = (p: string) => (existsSync(p) ? readFileSync(p, "utf8") : "");

interface Row {
  name: string;
  input: OfferInput;
  verdict: Verdict;
  ids: string[];
  errors?: string[];
  withFinderCents?: number | null;
  feePct?: number | null;
}

const T: Row[] = [
  { name: "15% on $2,000 is over the cap", input: { amount: 2000, fee: 15 }, verdict: "stop", ids: ["fee_over_cap"], withFinderCents: 170000, feePct: 15 },
  { name: "exactly 10% is allowed", input: { amount: 2000, fee: 10 }, verdict: "ok", ids: ["fee_at_cap"], withFinderCents: 180000, feePct: 10 },
  { name: "10.01% is over", input: { amount: 2000, fee: "10.01" }, verdict: "stop", ids: ["fee_over_cap"] },
  { name: "9.99% is under", input: { amount: 2000, fee: 9.99 }, verdict: "ok", ids: ["fee_under_cap"] },
  { name: "0% fee", input: { amount: 500, fee: 0 }, verdict: "ok", ids: ["fee_zero"], withFinderCents: 50000 },
  { name: "150% is over the amount and the cap", input: { amount: 1000, fee: 150 }, verdict: "stop", ids: ["fee_over_amount", "fee_over_cap"], withFinderCents: 0 },
  { name: "100% is over the cap, not over the amount", input: { amount: 1000, fee: 100 }, verdict: "stop", ids: ["fee_over_cap"], withFinderCents: 0 },
  { name: "$200 on $2,000 = exactly 10% in dollars", input: { amount: 2000, fee: 200, feeUnit: "usd" }, verdict: "ok", ids: ["fee_at_cap"], feePct: 10 },
  { name: "$200.01 on $2,000 is one cent over", input: { amount: 2000, fee: "200.01", feeUnit: "usd" }, verdict: "stop", ids: ["fee_over_cap"] },
  { name: "$123.45 on $1,234.56 is under (cap $123.45)", input: { amount: "1234.56", fee: "123.45", feeUnit: "usd" }, verdict: "ok", ids: ["fee_under_cap"] },
  { name: "$123.46 on $1,234.56 is over", input: { amount: "1234.56", fee: "123.46", feeUnit: "usd" }, verdict: "stop", ids: ["fee_over_cap"] },
  { name: "$3,000 fee on $2,000 is more than the money", input: { amount: 2000, fee: 3000, feeUnit: "usd" }, verdict: "stop", ids: ["fee_over_amount", "fee_over_cap"], withFinderCents: 0 },
  { name: "dollar fee with no amount: can't tell the percent", input: { fee: 500, feeUnit: "usd" }, verdict: "unknown", ids: ["fee_unknown"] },
  { name: "percent fee with no amount still checks the cap", input: { fee: 25 }, verdict: "stop", ids: ["fee_over_cap"] },
  { name: "empty form", input: {}, verdict: "unknown", ids: ["fee_unknown"] },
  { name: "empty strings", input: { amount: "", fee: "  " }, verdict: "unknown", ids: ["fee_unknown"] },
  { name: "text like $1,234.50 and 12% is read", input: { amount: "$1,234.50", fee: "12%" }, verdict: "stop", ids: ["fee_over_cap"], withFinderCents: 108636 },
  { name: "odd amount text is an error", input: { amount: "lots", fee: 5 }, verdict: "ok", ids: ["fee_under_cap"], errors: ["amount_bad"] },
  { name: "negative amount", input: { amount: -5, fee: 5 }, verdict: "ok", ids: ["fee_under_cap"], errors: ["amount_negative"] },
  { name: "negative fee", input: { amount: 100, fee: -1 }, verdict: "unknown", ids: [], errors: ["fee_negative"] },
  { name: "fee is not a number", input: { amount: 100, fee: "ten" }, verdict: "unknown", ids: [], errors: ["fee_bad"] },
  { name: "huge amount", input: { amount: 1e12, fee: 5 }, verdict: "ok", ids: ["fee_under_cap"], errors: ["amount_too_big"] },
  { name: "silly fee percent", input: { amount: 100, fee: 5000 }, verdict: "unknown", ids: [], errors: ["fee_too_big"] },
  { name: "NaN and Infinity are errors", input: { amount: Number.NaN, fee: Number.POSITIVE_INFINITY }, verdict: "unknown", ids: [], errors: ["amount_bad", "fee_bad"] },
  { name: "upfront fee is a stop even at 5%", input: { amount: 1000, fee: 5, flags: { upfront: true } }, verdict: "stop", ids: ["upfront", "fee_under_cap"] },
  { name: "bank login is a stop", input: { flags: { bank: true } }, verdict: "stop", ids: ["bank", "fee_unknown"] },
  { name: "SSN alone is a warning", input: { amount: 1000, fee: 10, flags: { ssn: true } }, verdict: "careful", ids: ["ssn", "fee_at_cap"] },
  { name: "pressure alone is a warning", input: { amount: 1000, fee: 8, flags: { rush: true } }, verdict: "careful", ids: ["rush", "fee_under_cap"] },
  { name: "only-they-can-claim is a stop", input: { amount: 1000, fee: 10, flags: { onlyThem: true } }, verdict: "stop", ids: ["onlyThem", "fee_at_cap"] },
  { name: "sign before telling the source is a stop", input: { amount: 1000, fee: 10, flags: { signFirst: true } }, verdict: "stop", ids: ["signFirst", "fee_at_cap"] },
  { name: "says they are the State is a stop", input: { amount: 1000, fee: 0, flags: { saysState: true } }, verdict: "stop", ids: ["saysState", "fee_zero"] },
  { name: "false flags are ignored", input: { amount: 1000, fee: 10, flags: { upfront: false, bank: false } }, verdict: "ok", ids: ["fee_at_cap"] },
  { name: "every flag at once", input: { amount: 1000, fee: 30, flags: Object.fromEntries(FLAG_KEYS.map((k) => [k, true])) }, verdict: "stop", ids: ["fee_over_cap", "upfront", "bank", "onlyThem", "signFirst", "saysState", "ssn", "rush"] },
  { name: "amount 0 with a dollar fee", input: { amount: 0, fee: 10, feeUnit: "usd" }, verdict: "unknown", ids: ["fee_unknown"] },
  { name: "Spanish decimal comma 12,5 is 12.5%", input: { amount: "1000", fee: "12,5" }, verdict: "stop", ids: ["fee_over_cap"], feePct: 12.5, withFinderCents: 87500 },
  { name: "2,500 is two thousand five hundred", input: { amount: "2,500", fee: 10 }, verdict: "ok", ids: ["fee_at_cap"], withFinderCents: 225000 },
  { name: "a comma in an odd place is an error", input: { amount: "12,34,5", fee: 10 }, verdict: "ok", ids: ["fee_at_cap"], errors: ["amount_bad"] },
  { name: "$500 means dollars even when percent is picked", input: { amount: 10000, fee: "$500", feeUnit: "pct" }, verdict: "ok", ids: ["fee_under_cap"], feePct: 5, withFinderCents: 950000 },
  { name: "15% means percent even when dollars is picked", input: { amount: 1000, fee: "15%", feeUnit: "usd" }, verdict: "stop", ids: ["fee_over_cap"], withFinderCents: 85000 },
  { name: "exactly 10% on $10.05 keeps the same as the cap row", input: { amount: "10.05", fee: 10 }, verdict: "ok", ids: ["fee_at_cap"], withFinderCents: 905 },
  { name: "10.004% is over even though it rounds to 10%", input: { amount: 1000, fee: "10.004" }, verdict: "stop", ids: ["fee_over_cap"], feePct: 10 },
  { name: "1.005 dollars is 101 cents", input: { amount: 1.005, fee: 0 }, verdict: "ok", ids: ["fee_zero"], withFinderCents: 101 },
  { name: "typed 1.005 is one thousand five dollars (Spanish style)", input: { amount: "1.005", fee: 10 }, verdict: "ok", ids: ["fee_at_cap"], withFinderCents: 90450 },
  { name: "typed $12.400,00 with a 1.240 dollar fee is exactly the cap", input: { amount: "$12.400,00", fee: "1.240", feeUnit: "usd" }, verdict: "ok", ids: ["fee_at_cap"], withFinderCents: 1116000 },
  { name: "one cent at 10%", input: { amount: 0.01, fee: 10 }, verdict: "ok", ids: ["fee_at_cap"] },
];

describe("checkOffer table", () => {
  it.each(T)("$name", (row) => {
    const r = checkOffer(row.input);
    expect(r.verdict).toBe(row.verdict);
    const ids = r.findings.map((f) => f.id);
    expect(ids).toEqual(row.ids);
    expect(r.errors).toEqual(row.errors ?? []);
    if (row.withFinderCents !== undefined) expect(r.keep?.withFinderCents ?? null).toBe(row.withFinderCents);
    if (row.feePct !== undefined) expect(r.feePct).toBe(row.feePct);
  });

  it("has at least 25 cases", () => expect(T.length).toBeGreaterThanOrEqual(25));

  it("stops always come before warnings and warnings before info", () => {
    const order = { stop: 0, warn: 1, info: 2 } as const;
    for (const row of T) {
      const s = checkOffer(row.input).findings.map((f) => order[f.severity]);
      expect(s).toEqual([...s].sort((a, b) => a - b));
    }
  });
});

describe("what you keep", () => {
  it("claim yourself = 100%, cap = 10%, finder = amount − fee", () => {
    const r = checkOffer({ amount: "3674775.50", fee: 20 });
    expect(r.keep).toEqual({ yourselfCents: 367477550, capCents: 36747755, atCapCents: 330729795, withFinderCents: 293982040 });
  });
  it("cap rounds down to the cent so it is never over 10%", () => {
    expect(capCents(12345)).toBe(1234);
    expect(maxFinderFee(123.45)).toBe(12.34);
    expect(maxFinderFee(0)).toBe(0);
    expect(maxFinderFee(-3)).toBe(0);
    expect(maxFinderFee(Number.NaN)).toBe(0);
  });
  it("no amount = no keep numbers", () => expect(checkOffer({ fee: 5 }).keep).toBeNull());
  it("no fee = keep shows yourself and cap only", () => {
    expect(checkOffer({ amount: 100 }).keep).toEqual({ yourselfCents: 10000, capCents: 1000, atCapCents: 9000, withFinderCents: null });
  });
  it("a fee just over 10% never reads as plain 10%", () => {
    const f = checkOffer({ amount: 1000, fee: "10.004" }).findings[0];
    expect(findingText(f, "en")).toContain("a bit more than 10%");
    expect(findingText(f, "es")).toContain("un poco más del 10%");
  });
  it("over-cap finding says how much over", () => {
    const f = checkOffer({ amount: 2000, fee: 15 }).findings[0];
    expect(f.values.overCents).toBe(10000);
    expect(findingText(f, "en")).toContain("$100.00 more than the law allows");
  });
});

describe("parseNumber", () => {
  it.each([
    ["1,000", 1000], ["$5", 5], [" 7.5 ", 7.5], [".5", 0.5], ["12%", 12], ["", null], [null, null], ["1e3", Number.NaN], ["1.2.3", Number.NaN],
  ] as const)("%s → %s", (raw, want) => {
    const got = parseNumber(raw);
    if (Number.isNaN(want as number)) expect(Number.isNaN(got)).toBe(true);
    else expect(got).toBe(want);
  });
});

describe("parseMoney", () => {
  it.each([
    ["12400", 12400], ["12400.00", 12400], ["12400,50", 12400.5], ["3674775.50", 3674775.5], ["350", 350], ["$5", 5], [" 7.5 ", 7.5], [".5", 0.5], ["0.01", 0.01],
    ["12,400.00", 12400], ["12,400", 12400], ["$1,234,567.89", 1234567.89],
    ["12.400,00", 12400], ["12.400", 12400], ["$ 1.234.567,89", 1234567.89],
    ["12 400", 12400], ["12\u00a0400", 12400], ["12\u202f400,50", 12400.5], ["1 234 567.89", 1234567.89],
    ["-5", -5], ["", null], [null, null], [12.345, 12.345],
  ] as const)("%s → %s", (raw, want) => expect(parseMoney(raw)).toBe(want));
  it.each(["12,34,5", "1.2.3", "12,400,00", "12.400.00", "1,250.000", "1.250,000", "1234.567", "12 40", "1e3", "abc", "12'400"])(
    "%s can't be read, so it is never a guess", (raw) => expect(parseMoney(raw)).toBeNaN());
});

describe("sources and words", () => {
  const notes = [
    readIf(`${process.env.HOME}/Hackathons/_data/owed/gf/RESEARCH.md`),
    readIf(`${process.env.HOME}/Hackathons/_data/owed/gf/_notes/safety-and-framing.md`),
    readIf(`${process.env.HOME}/Hackathons/_data/owed/gf/RESEARCH-lanes.md`),
  ];
  const research = notes.join("\n");
  // The private notes live on one computer only. Every file has to be there, or the check is skipped.
  const hasResearch = notes.every((n) => n.trim().length > 0);

  it("every finding cites at least one source", () => {
    for (const row of T) for (const f of checkOffer(row.input).findings) expect(f.sources.length).toBeGreaterThan(0);
  });
  it("every quote is 15 words or fewer", () => {
    for (const s of Object.values(SOURCES)) expect(s.quote.split(/\s+/).filter((w) => w !== "…").length).toBeLessThanOrEqual(15);
  });
  it.runIf(hasResearch)("every URL and quote is in the research notes", () => {
    const flat = (x: string) => x.replace(/[“”"]/g, '"').replace(/[’]/g, "'").replace(/\s+/g, " ");
    for (const s of Object.values(SOURCES)) {
      expect(research).toContain(s.url.replace("https://", ""));
      for (const part of s.quote.split("…").map((p) => p.trim()).filter(Boolean)) expect(flat(research)).toContain(flat(part));
    }
  });
  it("every finding has English and Spanish words", () => {
    const all = checkOffer({ amount: 1000, fee: 30, flags: Object.fromEntries(FLAG_KEYS.map((k) => [k, true])) });
    for (const f of [...all.findings, ...checkOffer({ amount: 100, fee: 5 }).findings, ...checkOffer({ amount: 100, fee: 10 }).findings, ...checkOffer({ fee: 0 }).findings, ...checkOffer({}).findings]) {
      expect(findingText(f, "en").length).toBeGreaterThan(20);
      expect(findingText(f, "es").length).toBeGreaterThan(20);
      expect(findingText(f, "es")).not.toBe(findingText(f, "en"));
    }
  });
  it("both languages have the same keys and carry the safety + not-advice lines", () => {
    expect(Object.keys(WORDS_ES).sort()).toEqual(Object.keys(WORDS_EN).sort());
    expect(WORDS_EN.safety).toBe("Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone to claim.");
    expect(WORDS_EN.notAdvice).toBe("For learning and checking only. Not financial or legal advice.");
    expect(WORDS_EN.savings(money(36747755))).toBe("A finder could charge up to $367,477.55 (10%). Claiming yourself is free.");
  });
});
