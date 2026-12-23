import { describe, expect, it } from "vitest";
import { MAX_LETTER, scanLetter, scanHref, segments } from "@/lib/check/letter";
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

describe("scan: money written in different ways", () => {
  it.each([
    ["$12,400.00", "12400.00"], ["$12,400", "12400.00"], ["$12400", "12400.00"], ["$1,234,567.89", "1234567.89"], ["$350", "350.00"], ["$7.50", "7.50"],
    ["$12.400,00", "12400.00"], ["$12.400", "12400.00"], ["$1.234.567,89", "1234567.89"], ["US$ 12.400,00", "12400.00"], ["$7,50", "7.50"],
    ["$12 400", "12400.00"], ["$12\u00a0400,50", "12400.50"], ["USD 12,400", "12400.00"],
    ["12.400 dólares", "12400.00"], ["12.400,00 dólares", "12400.00"], ["12 400 dólares", "12400.00"], ["12,400.00 dollars", "12400.00"], ["12,400 USD", "12400.00"],
    ["15 mil dólares", "15000.00"], ["$1.5 million", "1500000.00"], ["2,5 millones de dólares", "2500000.00"], ["$15k", "15000.00"],
  ])("%s is read as %s", (money, want) => {
    for (const t of [`Usted tiene ${money} en propiedad no reclamada.`, `The total is ${money}.`, `Valor: ${money}, a su nombre`]) {
      const s = scanLetter(t);
      expect(s.amount).toBe(want);
      expect(s.hits.map((h) => h.text)).toEqual([money]);
    }
  });
  it.each(["$12,400,00", "$12.400.00", "$1,250.000", "$12'400", "$1234.567", "$12, 400", "$12 mil 400", "$1.234 millones", "1.2.3 dólares"])(
    "%s is marked as can't read, never guessed", (money) => {
      const s = scanLetter(`Usted tiene ${money} en propiedad no reclamada. También hay $90.`);
      expect(s.amount).toBe("");
      expect(s.hits.map((h) => h.kind)).toContain("cantRead");
    });
  it("an unreadable fee does not hide a readable amount", () => {
    const s = scanLetter("Our processing fee is $1,2,3 today. " + " ".repeat(80) + "You have $900 in unclaimed funds.");
    expect(s.fee).toBe("");
    expect(s.amount).toBe("900.00");
  });
  it("percents keep every digit", () => {
    expect(scanLetter("Nuestra comisión es de 12,5%.").fee).toBe("12.5");
    expect(scanLetter("Our fee is 10.004%.").fee).toBe("10.004");
  });
  it("the Spanish amount and fee reach the verdict", () => {
    const s = scanLetter("Tiene $12.400,00 en propiedad no reclamada. Nuestra comisión es de 25%.");
    const r = checkOffer({ amount: s.amount, fee: s.fee, feeUnit: s.unit });
    expect(r.amountCents).toBe(1_240_000);
    expect(r.findings[0].id).toBe("fee_over_cap");
  });
  it.each([
    ["You have $500 100% guaranteed in unclaimed funds. Our fee is 10%.", "500.00", "10"],
    ["Usted tiene $800 100% gratis en fondos", "800.00", ""],
    ["You are owed $1,250.00. 100% legal.", "1250.00", ""],
    ["You are owed $500. 365 days a year we help.", "500.00", ""],
    ["Amount owed: $500\n123 Main Street", "500.00", ""],
    ["Reclame 12.400,00 $ de fondos. Cuota de $90 por adelantado.", "12400.00", "90"],
    ["Usted tiene $15 mil en propiedad no reclamada", "15000.00", ""],
    ["Tiene $12.400,00 y la comisión es $1.240,00", "12400.00", "1240"],
    ["Property A $2,000 and property B $9,000. Fee $300", "2000.00", "300"],
    ["We hold $5 hundred of unclaimed funds", "500.00", ""],
    ["We hold $2.5B in unclaimed funds", "2500000000.00", ""],
    ["We hold $2MM in unclaimed funds", "2000000.00", ""],
    ["Unclaimed property: $12,400.00\nFee: $1,860.00", "12400.00", "1860"],
    ["Saldo: $12,400.00\nComisión: $1,240.00", "12400.00", "1240"],
    ["We found $12,400. Fee: $1,240.", "12400.00", "1240"],
    ["Amount: $900\nFee: $90", "900.00", "90"],
    ["Hemos recuperado más de 5 millones de dólares para nuestros clientes. Encontramos $6,700 en fondos no reclamados a su nombre. Cobramos 30%.", "6700.00", "30"],
    ["California holds over $15 billion in unclaimed property. We found $6,700 in your organization's name, and our fee is 10%.", "6700.00", "10"],
    ["You are owed $20,000 - 10% fee applies.", "20000.00", "10"],
    ["Le deben $20,000 — 10% de comisión.", "20000.00", "10"],
    ["Check 4471 - $318.40. Fee 10%", "318.40", "10"],
    ["We found $12,400 - 3 separate accounts - held by the state.", "12400.00", ""],
    ["You are owed $8,000. Our fee is $1,000 or 10%, whichever is greater.", "8000.00", "10"],
    ["Unclaimed funds: $1,200.00\nProcessing fee: $120.00\nTotal due now: $120.00", "1200.00", "120"],
    ["Amount held: $1,200.00\nFee: $120.00\nTotal to you: $1,080.00", "1200.00", "120"],
    ["Monto: $1,200.00\nComisión: $120.00\nTotal a recibir: $1,080.00", "1200.00", "120"],
    ["The state holds $1.2 million for you, including $40,000 from Wells Fargo. Fee 10%.", "1200000.00", "10"],
    ["We have returned a total of $850,000 to schools. We found $2,400 in your name. Fee 10%.", "2400.00", "10"],
    ["We have helped groups recover $3 million. You are owed $2,400. Fee 10%.", "2400.00", "10"],
    ["You keep 80%! We only take 20% as our fee.", "", "20"],
    ["98% of our clients get paid. Our fee is 10%.", "", "10"],
    ["98 percent of our clients get paid. Our fee is 10 percent.", "", "10"],
    ["AT&T $500\nChase $700\nTotal $1,200\nFee $120", "1200.00", "120"],
  ])("reads the right numbers: %s", (letter, amount, fee) => {
    const s = scanLetter(letter);
    expect([s.amount, s.fee]).toEqual([amount, fee]);
  });
  it.each([
    "unclaimed funds $500 365 days a year", "On May 5 300 dollars of property", "tel 555 123 400 dollars in funds", "tel: 555 123 400 dollars in funds",
    "We found $2 mil in unclaimed funds", "We hold $2 M in unclaimed funds", "Usted tiene 12 mil 400 dólares en fondos", "Hay 1 millón 200 mil dólares en fondos",
    "You have $12  400 in funds", "You have $12\n400 in funds", "We hold $1 million and a half in funds", "Property worth $1,234-$5,678",
    "Property worth $5,000 - $10,000", "Property valued between $5,000 and $10,000", "Property worth $5,000 to $10,000", "Fondos entre $5,000 y $10,000", "Fondos de $5,000 a $10,000",
    "We hold $5 hundred thousand in funds",
  ])("marks it and leaves the amount empty: %s", (letter) => {
    const s = scanLetter(letter);
    expect(s.amount).toBe("");
    expect(s.hits.map((h) => h.kind)).toContain("cantRead");
  });
  it.each(["La comisión es del 10,125%", "Our fee is 33 1/3%", "Our fee is 10-15%", "Our fee is 10% to 15%", "Our fee is between 10% and 15%", "Cobramos del 10 al 15 por ciento", "Our fee is 10 percent to 15 percent", "Our fee is 10½%", "Our fee is 12.5.0%. 100% safe."])(
    "marks a fee that can't be read and leaves it empty: %s", (letter) => {
      const s = scanLetter(letter);
      expect(s.fee).toBe("");
      expect(s.hits.map((h) => h.kind)).toContain("cantRead");
    });
  it("a real amount in millions is not lost to a small number", () => {
    expect(scanLetter("Your foundation is owed $1.2 million. Send $99 today to begin.").amount).toBe("1200000.00");
  });
  it("stays quick on the longest, oddest letter", () => {
    for (const bit of ["$1 fee ", "$1 mil ", "100 ", "$1 ", "1.1.1", "1", "10% to "]) {
      const t0 = performance.now();
      scanLetter(bit.repeat(Math.ceil(MAX_LETTER / bit.length)));
      expect(performance.now() - t0, bit).toBeLessThan(5_000); // loose on purpose: slow computers run this too
    }
  }, 60_000);
  it("dates, years and phone numbers next to money stay out of it", () => {
    expect(scanLetter("En 2025 500 dólares en fondos.").amount).toBe("500.00");
    expect(scanLetter("You are owed $500, 2 days left.").amount).toBe("500.00");
  });
});
