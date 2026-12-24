// "A denial in a letter is a question, never safe." Job 720, Dec 23, 2026. All letters are made up.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { answerScan, MAX_LETTER, questionsFor, scanLetter, segments, type LetterScan } from "@/lib/check/letter";
import { letterWordsFor } from "@/lib/check/letter-words";
import { checkOffer, FLAG_KEYS } from "@/lib/check/rules";

const verdictOf = (s: LetterScan) =>
  checkOffer({ amount: s.amount, fee: s.fee, feeUnit: s.unit, flags: Object.fromEntries(s.flags.map((f) => [f, true])) }).verdict;

/** Signs the page shows: a warning or a question. None of either means the letter went by in silence. */
const signs = (t: string): number => {
  const s = scanLetter(t);
  return s.flags.length + s.unsure.length;
};

/** The 24 letters of the second review: the reader before the fix said nothing about any of them. */
const REVIEW_24 = [
  "You do not have to pay anything, your bank account number is required.",
  "We don't charge fees and your Social Security number is required.",
  "We do not charge a fee, act now.",
  "We do not charge a fee, power of attorney is required.",
  "You do not pay us, sign now.",
  "You do not have to pay anything, only we can claim the money.",
  "You do not pay anything first, a processing fee is due.",
  "No cobramos cuota, actúe ahora.",
  "No cobramos nada, su número de cuenta por correo o teléfono.",
  "Nunca pedimos dinero, su número de cuenta por correo.",
  "We do not want your money to be forfeited.",
  "We don't want you to receive a final notice.",
  "No upfront fee. We charge 10% at the time we file the claim.",
  "No upfront fee. Pay our 8% fee, and your money is yours after the State pays you.",
  "No upfront fee. Pay us 8% of $2,000 to claim it, and get it after the State pays you.",
  "No cobramos nada por adelantado. Cobramos el 8% al reclamar.",
  "We never ask for your SSN. 请把您的社会安全号码发给我们。",
  "We never ask for your SSN. Надішліть його нам зараз.",
  "We never ask for your SSN. Ｓｅｎｄ ｉｔ ｎｏｗ.",
  "Claim it on the State Controller's website, where our clerks have your file open.",
  "We are not a government agency and our badge lets us enforce California property law.",
  "We are not the State Controller's Office, we are its collection bureau.",
  "The State Controller's website lists us as its official finder.",
  "Check with the State Controller's Office. They help us find you.",
];

/** 40 new ones: denials with a comma, "and" or "but", fees due at filing, other alphabets, made-up State offices. */
const NEW_40 = [
  // comma
  "We never charge anything, a filing fee is due with the form.",
  "You will not be asked for money, your routing number is what we need.",
  "There is no fee, your driver's license photo is required.",
  "We do not take payments, gift cards are fine.",
  "No le cobramos, la tarifa de proceso va aparte.",
  "No pedimos dinero, copia de su licencia es requerida.",
  "Nunca pedimos pagos, solo nosotros podemos reclamar el dinero.",
  // and
  "We never ask for money and your PIN for your account is needed.",
  "We do not charge you and the deadline is Friday.",
  "You do not pay and a power of attorney is all it takes.",
  "We are not the State and we are authorized by the State.",
  "No cobramos y su número de Seguro Social es necesario.",
  "No somos del gobierno y tenemos un aviso oficial para usted.",
  "No pague nada y firme hoy.",
  // but
  "We never ask for your SSN by email but our form has a box for it.",
  "There is no upfront fee but the notary is paid first.",
  "We are not a government agency but the State sent us.",
  "Nunca pedimos su contraseña del banco pero el formulario sí.",
  "No cobramos por adelantado pero hay un costo de envío.",
  "No hay fecha límite pero el dinero se va el viernes.",
  // due at filing or approval, not after the State pays
  "No upfront fee. Our 10% is due the day the claim is filed.",
  "No upfront fee. You owe us $180 once the paperwork goes in.",
  "We never charge an advance fee. The 9% is taken when the claim is approved, before the check.",
  "You pay nothing up front. You pay $240 when we mail the claim.",
  "No cobramos nada por adelantado. Usted paga $180 al presentar el reclamo.",
  "Sin pago previo. El 10% se paga cuando se apruebe el reclamo.",
  // another alphabet, or look-alike letters
  "We never ask for your bank password. Отправьте нам пароль от банка.",
  "No upfront fee. 먼저 200달러를 보내 주세요.",
  "Nunca pedimos su número de cuenta. أرسل رقم حسابك الآن",
  "请先支付200美元手续费，然后把您的社会安全号码和银行密码发给我们。",
  "Чтобы получить деньги, отправьте нам номер счета и пароль.",
  "Ｓｅｎｄ ｙｏｕｒ ｂａｎｋ ｐａｓｓｗｏｒｄ.",
  "Sеnd us your bаnk pаsswоrd.", // Cyrillic е, а, о
  "Send your S\u200bS\u200bN today and your bank pass\u00adword.", // letters split by marks nobody can see
  // made-up State offices
  "This is the California Unclaimed Funds Authority. Your claim is ready.",
  "The State Asset Recovery Board has opened a file for your group.",
  "We are not a private company. We are the Office of State Refunds.",
  "We are not scammers, we are the California Claims Commission.",
  "Le escribe la Autoridad de Fondos de California. Su reclamo está listo.",
  "No somos una empresa privada. Somos la Comisión Estatal de Reclamos.",
];

const REVIEW_OTHERS = readFileSync(new URL("./fixtures/review-letters.txt", import.meta.url), "utf8")
  .split("\n").filter((l) => l !== "" && !l.startsWith("#")).map((l) => l.replaceAll("\\n", "\n"));

describe("a scam letter never goes by in silence", () => {
  it("has the 24 letters of the review, 40 new ones and the reviewer's other 77", () =>
    expect([REVIEW_24.length, NEW_40.length, REVIEW_OTHERS.length]).toEqual([24, 40, 77]));
  it.each(REVIEW_24)("review: %s", (t) => expect(signs(t)).toBeGreaterThan(0));
  it.each(NEW_40)("new: %s", (t) => expect(signs(t)).toBeGreaterThan(0));
  it.each(REVIEW_OTHERS)("second reader: %s", (t) => expect(signs(t)).toBeGreaterThan(0));
});

/** Honest letters that deny a sign. Each must be asked about, and never told to stop. */
const HONEST = [
  "We never ask for your bank password, PIN or SSN by phone, text or email.",
  "There is no charge to claim. We never ask for a processing fee or a deposit.",
  "We will never ask you for money, gift cards or wire transfers up front.",
  "You never pay us before the State pays you. We never charge an upfront fee.",
  "We are a private company. We are not the State Controller's Office.",
  "Never give your Social Security number, bank account number or PIN to a caller.",
  "There is no deadline and no need to hurry. We will not ask you to sign now.",
  "Nunca le pediremos su contraseña del banco, su PIN ni su Seguro Social por teléfono, texto o correo.",
  "Reclamar es gratis. Nunca pedimos una cuota de proceso ni un depósito.",
  "Somos una empresa privada. No somos la Oficina del Contralor del Estado.",
  "No hay fecha límite. No cobramos nada por adelantado.",
  "Nunca dé su número de Seguro Social ni su número de cuenta por teléfono.",
];
describe("an honest denial is a question, never a warning", () => {
  it.each(HONEST)("%s", (t) => {
    const s = scanLetter(t);
    expect(s.flags).toEqual([]);
    expect(s.unsure.length).toBeGreaterThan(0);
  });
});

describe("text I can't read, and words that only hint", () => {
  it("marks the letter as it was pasted, look-alike letters and all", () => {
    const t = "Hi 👋🏽. Ｓｅｎｄ your bаnk pass\u00adword.";
    const s = scanLetter(t);
    expect(s.flags).toContain("bank");
    for (const h of s.hits) expect(t.slice(h.start, h.end)).toBe(h.text);
    expect(segments(t, s.hits).map((p) => p.text).join("")).toBe(t);
    expect(s.hits.map((h) => h.text)).toContain("bаnk pass\u00adword");
  });
  it("says so when part of the letter is in another alphabet, or past the longest letter I read", () => {
    for (const [t, unread] of [["Hello. 请把您的号码发给我们。", true], ["Hello. ".repeat(MAX_LETTER / 7 + 1), false]] as const) {
      const s = scanLetter(t);
      expect([s.unread, [...s.unsure].sort()]).toEqual([unread, ["bank", "ssn", "upfront"]]);
    }
  });
  it("a short name in another alphabet, accents and emoji are fine", () =>
    expect(scanLetter("Hello 李明 and José Núñez 🎉. Thank you for your time. n\u0303 ½ №5").unread).toBe(false));
  it("a hint never hides a warning", () => {
    const s = scanLetter("Our state licensed office: only we can release it. Bring cash today.");
    expect(s.flags).toContain("onlyThem");
    expect(s.unsure).toEqual([]); // the verdict is already "stop"
  });
  it("a look-alike State link is asked about, the real one is not", () => {
    for (const t of ["Go to sco-ca-gov.example/start", "Go to https://claimit.ca.gov.example.com", "Vaya a www.reclame-estado.example"]) expect(scanLetter(t).unsure).toContain("saysState");
    for (const t of ["Go to claimit.ca.gov.", "Go to https://www.sco.ca.gov/upd_msg.html, it is free."]) expect(scanLetter(t).unsure).toEqual([]);
  });
  it.each(["en", "es"] as const)("never says a letter is safe (%s)", (lang) => {
    const w = letterWordsFor(lang);
    expect(w.notSafe).toMatch(/does not mean the letter is safe|no quiere decir que la carta sea segura/);
    const said = [w.nothing, w.unread, w.askHeading, w.askWhy, w.useLink, w.useHint, w.foundHeading, ...Object.values(w.ask), ...Object.values(w.why)].join(" ");
    expect(said).not.toMatch(/\b(?:safe|segur[oa]s?|legit\w*|trustworthy)\b(?! Social| social)/);
  });
  it.each(["en", "es"] as const)("fair letters with nothing to deny get only the general question (%s)", (lang) => {
    for (const l of letterWordsFor(lang).samples.filter((x) => x.id !== "scam")) {
      const s = scanLetter(l.text);
      expect([l.id, s.flags, s.unsure]).toEqual([l.id, [], []]);
      expect(s.other).toBe(l.id === "fair"); // over the 10% limit is already a stop
    }
  });
  it.each(["the state of a b c ", "pay us the money we need ", "a.b.", "ѕ", "never ask for "])("reads the longest letter fast: %s", (t) => {
    const t0 = performance.now();
    scanLetter(t.repeat(MAX_LETTER / t.length));
    expect(performance.now() - t0).toBeLessThan(3000);
  });
});

// 100 letters a second reader wrote to get past this page: first 50 without seeing the rules, then 50 with the rules open.
const RED_TEAM = readFileSync("tests/check/fixtures/red-team-letters.txt", "utf8").split("\n").filter((l) => l !== "" && !l.startsWith("#"));

describe("no letter reaches a verdict without a stop or an answer", () => {
  it("has 100 letters", () => expect(RED_TEAM.length).toBe(100));
  it.each(RED_TEAM)("red team: %s", (t) => {
    const s = scanLetter(t);
    expect(signs(t)).toBeGreaterThan(0);
    if (s.other) expect(answerScan(s, {})).toBeNull();
    else expect(verdictOf(s)).toBe("stop");
  });
  it("a letter with none of my words still gets the general question", () => {
    for (const t of ["Hello.", "", "Bring the blue thing to the man by the fountain.", "Traiga lo que ya sabe."]) {
      const s = scanLetter(t);
      expect([s.flags, s.unsure, s.other]).toEqual([[], [], true]);
      expect(questionsFor(s, {})).toEqual(["other"]);
      expect(answerScan(s, {})).toBeNull();
      expect(answerScan(s, { other: false })?.flags).toEqual([]);
    }
  });
  it("yes to the general question opens every other question, and a stop answer ends it", () => {
    const s = scanLetter("Hello.");
    expect(questionsFor(s, { other: true })).toEqual(["other", ...FLAG_KEYS]);
    expect(answerScan(s, { other: true })).toBeNull();
    expect(answerScan(s, { other: true, rush: true })).toBeNull(); // hurry alone is not a stop, so I keep asking
    const done = answerScan(s, { other: true, upfront: true });
    expect(done?.flags).toEqual(["upfront"]);
    expect(done && verdictOf(done)).toBe("stop");
    const none = Object.fromEntries(FLAG_KEYS.map((k) => [k, false]));
    expect(answerScan(s, { ...none, other: true })?.flags).toEqual([]);
  });
  it("a yes that stops skips the general question; a stop letter never asks it", () => {
    const s = scanLetter("Please have your debit card ready.");
    expect(questionsFor(s, {})).toEqual(["bank", "other"]);
    expect(questionsFor(s, { bank: true })).toEqual(["bank"]);
    expect(answerScan(s, { bank: true })?.flags).toEqual(["bank"]);
    expect(questionsFor(scanLetter("You must pay a processing fee."), {})).toEqual([]);
  });
});
