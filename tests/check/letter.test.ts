import { describe, expect, it } from "vitest";
import { scanLetter, scanHref, segments } from "@/lib/check/letter";
import { letterWordsFor } from "@/lib/check/letter-words";
import { checkOffer, type FlagKey } from "@/lib/check/rules";

const flagsOf = (t: string) => scanLetter(t).flags;

const PHRASES: readonly (readonly [FlagKey, string])[] = [
  ["upfront", "You must pay $200 up front."],
  ["upfront", "A processing fee is due."],
  ["upfront", "Send payment in advance to begin."],
  ["upfront", "Please buy gift cards for the fee."],
  ["upfront", "Debe pagar por adelantado."],
  ["upfront", "Hay una tarifa de procesamiento."],
  ["bank", "Send your bank password today."],
  ["bank", "We need your routing number."],
  ["bank", "Log in to your bank and share it."],
  ["bank", "Necesitamos la contraseña de su banco."],
  ["bank", "Envíe su número de cuenta."],
  ["ssn", "Reply with your Social Security number."],
  ["ssn", "Send your SSN to verify."],
  ["ssn", "Copy of your ID is needed."],
  ["ssn", "Envíe su número de Seguro Social."],
  ["rush", "ACT NOW before it is gone."],
  ["rush", "This is your final notice."],
  ["rush", "Reply within 48 hours."],
  ["rush", "The funds will be forfeited."],
  ["rush", "Actúe ahora mismo."],
  ["rush", "Esta es su última oportunidad."],
  ["rush", "Responda dentro de 3 días."],
  ["onlyThem", "Only we can release this money."],
  ["onlyThem", "You cannot claim it yourself."],
  ["onlyThem", "We are the only agents with access."],
  ["onlyThem", "Solo nosotros podemos reclamarlo."],
  ["onlyThem", "Usted no puede reclamarlo usted mismo."],
  ["signFirst", "Sign the agreement today."],
  ["signFirst", "We will tell you the details after you sign."],
  ["signFirst", "Please grant power of attorney."],
  ["signFirst", "Firme primero el acuerdo."],
  ["signFirst", "Le diremos todo después de que firme."],
  ["saysState", "We are calling on behalf of the State Controller's Office."],
  ["saysState", "This is an official notice from the state."],
  ["saysState", "We are with the state of California."],
  ["saysState", "Llamamos en nombre del Estado."],
  ["saysState", "Somos del Estado de California."],
];

describe("scan: scam wording (English and Spanish)", () => {
  it.each(PHRASES)("%s: %s", (flag, text) => {
    expect(flagsOf(text)).toContain(flag);
  });
  it("has at least 30 phrases", () => expect(PHRASES.length).toBeGreaterThanOrEqual(30));
  it.each(["Dear owner, we can help you file a claim. Write back with questions.", "Estimado propietario, podemos ayudarle.", ""])(
    "plain text trips no flag: %s", (t) => expect(flagsOf(t)).toEqual([]));
});

describe("scan: fee and amount", () => {
  it("reads a percent next to fee words and the dollars near property words", () => {
    const s = scanLetter("You have $1,250.00 in unclaimed property. Our fee is 8% of what we recover.");
    expect(s.fee).toBe("8");
    expect(s.unit).toBe("pct");
    expect(s.amount).toBe("1250.00");
  });
  it("reads Spanish 'comisión de 15 por ciento'", () => {
    const s = scanLetter("Tiene 800 dólares en fondos. Nuestra comisión es de 15 por ciento.");
    expect(s.fee).toBe("15");
    expect(s.amount).toBe("800.00");
  });
  it("reads a dollar fee when there is no percent", () => {
    const s = scanLetter("Pay a processing fee of $350. Your unclaimed funds are $12,400.00.");
    expect(s.unit).toBe("usd");
    expect(s.fee).toBe("350");
    expect(s.amount).toBe("12400.00");
  });
  it("finds nothing in an empty or number-free letter", () => {
    const s = scanLetter("Hello there");
    expect(s.hits).toEqual([]);
    expect(s.fee).toBe("");
    expect(s.amount).toBe("");
  });
  it("hits never overlap and segments rebuild the letter", () => {
    const t = "FINAL NOTICE: pay a processing fee of $350 up front within 48 hours. Sign today. You have $900 in unclaimed funds. Fee 25%.";
    const s = scanLetter(t);
    for (let i = 1; i < s.hits.length; i++) expect(s.hits[i].start).toBeGreaterThanOrEqual(s.hits[i - 1].end);
    expect(segments(t, s.hits).map((x) => x.text).join("")).toBe(t);
  });
  it("only reads the first 20,000 characters", () => {
    expect(scanLetter("x".repeat(30_000) + " pay up front").hits).toEqual([]);
  });
});

describe("sample letters", () => {
  const verdictOf = (lang: "en" | "es", id: string) => {
    const l = letterWordsFor(lang).samples.find((x) => x.id === id)!;
    const s = scanLetter(l.text);
    return { s, r: checkOffer({ amount: s.amount, fee: s.fee, feeUnit: s.unit, flags: Object.fromEntries(s.flags.map((f) => [f, true])) }) };
  };
  it.each(["en", "es"] as const)("%s fair letter is not a stop and has no scam flags", (lang) => {
    const { s, r } = verdictOf(lang, "fair");
    expect(s.fee).toBe("8");
    expect(s.amount).toBe("1250.00");
    expect(s.flags).toEqual([]);
    expect(r.verdict).not.toBe("stop");
  });
  it.each(["en", "es"] as const)("%s over-cap letter stops on the fee", (lang) => {
    const { s, r } = verdictOf(lang, "overCap");
    expect(s.fee).toBe("25");
    expect(s.amount).toBe("4800.00");
    expect(r.findings.map((f) => f.id)).toContain("fee_over_cap");
    expect(r.verdict).toBe("stop");
  });
  it.each(["en", "es"] as const)("%s scam letter trips every scam flag and stops", (lang) => {
    const { s, r } = verdictOf(lang, "scam");
    expect(s.amount).toBe("12400.00");
    expect(s.fee).toBe("350");
    expect([...s.flags].sort()).toEqual(["bank", "onlyThem", "rush", "saysState", "signFirst", "ssn", "upfront"]);
    expect(r.verdict).toBe("stop");
  });
});

describe("scanHref", () => {
  it("carries only numbers and boxes, never the letter", () => {
    const s = scanLetter("Secret words. Fee is 15% of $2,000 unclaimed property. Pay up front.");
    const h = scanHref("/check", s, null);
    expect(h).toBe("/check?go=1&amount=2000.00&fee=15&unit=pct&upfront=1#result");
    expect(h).not.toMatch(/Secret/);
  });
});
