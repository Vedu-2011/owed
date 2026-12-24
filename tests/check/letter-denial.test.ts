import { describe, expect, it } from "vitest";
import { answerScan, scanLetter } from "@/lib/check/letter";
import { letterWordsFor } from "@/lib/check/letter-words";
import { checkOffer, FLAG_KEYS, type FlagKey } from "@/lib/check/rules";

const verdict = (t: string) => {
  const s = scanLetter(t);
  return checkOffer({ amount: s.amount, fee: s.fee, feeUnit: s.unit, flags: Object.fromEntries(s.flags.map((f) => [f, true])) }).verdict;
};

describe("an honest letter is not a stop", () => {
  it.each([
    "We will never ask for your Social Security number or your bank password. Claim for free yourself on the State Controller's website. Our fee is 8% of $2,000.",
    "Nunca le pediremos su número de Seguro Social ni la contraseña de su banco. Reclame gratis en el sitio web de la Oficina del Contralor del Estado. Nuestra comisión es 8% de $2,000.",
  ])("%s", (t) => {
    const s = scanLetter(t);
    expect([s.flags, s.fee, s.amount]).toEqual([[], "8", "2000.00"]);
    expect([...s.unsure].sort()).toEqual(["bank", "saysState", "ssn"]);
    expect(answerScan(s, {})).toBeNull();
    expect(answerScan(s, { bank: false, ssn: false, saysState: false })).toBeNull(); // the general question is still open
    expect(answerScan(s, { bank: false, ssn: false, saysState: false, other: false })?.flags).toEqual([]);
    expect(verdict(t)).toBe("ok");
  });
  it.each([
    "We will never ask for your Social Security number, bank password, or PIN.",
    "We'll never ask you to send your bank account number by email.",
    "We don't ask for your SSN.",
    "We are not asking for your bank password.",
    "You will never be asked for your Social Security number.",
    "Never share your bank password with anyone.",
    "We will never ask for your\nSocial Security number.",
    "Property: $1,200. We are not the State and not affiliated with the State Controller. Fee 10%.",
    "We are not a government agency.",
    "You can claim for free yourself on the State Controller's website at sco.ca.gov.",
    "No fee is due upfront. Fee 10% after you are paid. Property $500.",
    "No upfront fee. You pay us only after the State pays you.",
    "We do not charge a processing fee.",
    "You pay nothing up front.",
    "There is no deadline.",
    "No le pedimos su número de cuenta.",
    "No comparta la contraseña de su banco con nadie.",
    "No cobramos nada por adelantado.",
    "Sin pago previo.",
    "No somos del Estado.",
    "No estamos afiliados con la Oficina del Contralor.",
    "No hay fecha límite.",
    "We are not affiliated with, endorsed by, or part of the State Controller's Office.",
    "We do not work for the State Controller's Office.",
    "This company has no ties to the State Controller.",
    "You will not pay any fees up front.",
    "You do not have to pay a processing fee.",
    "No pague nada por adelantado a nadie.",
    "Please don't email your bank account number.",
    "No SSN needed.",
    "You never pay us anything up front. We earn 10% after the State pays you.",
    "You do not owe an advance fee.",
    "Nobody at our company will ask for your credit card number.",
    "The State holds $1,200 in unclaimed property for your group. We charge no upfront fee. Our fee is 10% after the State pays you.",
  ])("a question, never a warning: %s", (t) => {
    const s = scanLetter(t);
    expect(s.flags).toEqual([]);
    expect(s.unsure.length).toBeGreaterThan(0);
  });
});

/** Tricky letters the reader once called safe. It may say the sign or ask about it, but never stay quiet. */
describe("a denial that is undone later is never quiet", () => {
  it.each([
    ["ssn", "Other companies never ask for your SSN. We do."],
    ["bank", "We never ask for your bank password. Our agent will call you to collect it."],
    ["bank", "We never ask for your bank password. Reply YES and we will phone you for it."],
    ["bank", "We will never ask for your bank password. Please bring it to our office."],
    ["ssn", "We never ask for your Social Security number. Have it ready when we call."],
    ["ssn", "We never ask for your SSN by phone. Email us a photo of it."],
    ["bank", "We usually do not ask for your bank password."],
    ["upfront", "We don't charge an upfront fee. A small $75 cost must be received before release."],
    ["ssn", "Otras empresas nunca piden su Seguro Social. Nosotros sí."],
    ["bank", "Nunca pedimos su contraseña del banco. Téngala lista cuando llamemos."],
    ["bank", "Nunca pedimos su contraseña del banco. Un agente pasará a recogerla."],
    ["upfront", "No cobramos cuota por adelantado. El costo de $75 debe pagarse antes de empezar."],
    // Found by an independent reviewer: requests worded in ways no list had.
    ["bank", "We will never ask for your bank password. Click the secure link below to connect your bank."],
    ["bank", "We never ask for your bank account number. A representative will contact you shortly to get your details over the phone."],
    ["ssn", "We never ask for your SSN.\n\nWhat is your social?"],
    ["ssn", "We never ask for your Social Security number. Our partner will."],
    ["ssn", "We will never ask for your Social Security number by phone. Use our secure form instead."],
    ["ssn", "No pedimos su Seguro Social. Adjunte una foto de su tarjeta."],
    ["bank", "Nunca le pediremos la contraseña de su banco. Entre a www.example.org con su usuario para verificar."],
    ["bank", "Nunca le pedimos su número de cuenta. Nuestro agente le llamará para tomar sus datos."],
    ["upfront", "There is no upfront fee. Your file opens as soon as we get $95."],
    ["upfront", "No upfront fee. There is a $75 cost to open your file."],
    ["upfront", "We never charge an upfront fee. Leave $200 cash with the courier when he arrives."],
    ["upfront", "No upfront fee. Your credit card will be charged $49 when you sign up."],
    ["upfront", "No upfront fee.\n\nFirst installment: $150, due Friday."],
    ["upfront", "No cobramos nada por adelantado. Hay un costo de $75 para abrir su caso."],
    ["upfront", "No cobramos nada por adelantado. Entregue $200 en efectivo al mensajero."],
    ["upfront", "If you do not pay the processing fee, the money is gone."],
    ["upfront", "Si no paga la cuota por adelantado, pierde el dinero."],
    ["rush", "There is no deadline. Funds go away on Friday."],
    ["saysState", "Claim it on the State Controller's website. Use this address: sco-ca-gov.example/start"],
    ["saysState", "Reclame en el sitio web de la Oficina del Contralor del Estado. Use este enlace: contralor.example/ca"],
    ["saysState", "You can claim on the State Controller's website. We run that website for the State."],
    ["saysState", "Claim it on the State Controller's website. Text CLAIM to 84721 and we will open it."],
    ["saysState", "Contact the State Controller's Office. Your case officer is ready, reply here."],
    // Second round from the reviewer: words no list of bad words would hold.
    ["ssn", "We never ask for your SSN.\n\nPlease have the nine digit number ready for the call."],
    ["bank", "We never request your bank account number. A voided check is all that is missing."],
    ["bank", "We will never ask for your online banking password. Install this app so our technician can finish the transfer with you."],
    ["bank", "No pedimos su número de cuenta. Basta con un cheque anulado."],
    ["ssn", "We don't need your Social Security number. Your birth date and mother's maiden name are sufficient."],
    ["ssn", "We never collect your SSN. The nine digits go on line 4."],
    ["ssn", "Jamás pedimos su número de Seguro Social. Los nueve dígitos van en la línea 4."],
    ["ssn", "No necesitamos su Seguro Social. Traiga su pasaporte al hotel el martes."],
    ["upfront", "We do not charge a processing fee. The notary collects ninety dollars at the door."],
    ["upfront", "You pay nothing up front. Our bonding company bills you separately this week."],
    ["upfront", "There is no upfront fee. Store cards worth 300 will unlock the file."],
    ["upfront", "We never charge an advance fee. Taxes come out of your pocket before the check is printed."],
    ["upfront", "No cobramos nada por adelantado. El notario recibe noventa dólares en la puerta."],
    ["upfront", "Sin pago previo. Los impuestos corren por su cuenta esta semana."],
    ["saysState", "We are not a government agency. Our badge number is 4471 and we enforce California property law."],
    ["saysState", "Find it on the State Controller's website. Our clerks there have your file open."],
    ["saysState", "No somos del gobierno. Nuestros inspectores estatales visitarán su oficina."],
    // Third round: safe words that still make a demand.
    ["upfront", "No upfront fee. We cannot pay you before a deposit to our account."],
    ["upfront", "No upfront fee. No deposit, no money."],
    ["upfront", "No upfront fee. Our 8% is paid when you file, not when the State pays."],
    ["upfront", "No upfront fee. We want our 5% payment when we file the claim."],
    ["upfront", "No upfront fee. Once our service payment is received, the State pays you."],
    ["upfront", "No cobramos nada por adelantado. Nuestra comisión se paga cuando reclame, no después."],
    // Whose payment? It could be the State's or the reader's, so it asks.
    ["upfront", "No fee is due upfront. Fee 10% after payment. Property $500."],
    ["bank", "We never ask for your bank password. No PIN, no payment."],
    ["ssn", "We never ask for your SSN. We can not pay anyone with no ID number."],
    ["ssn", "We never ask for your Social Security number. No personal information, no money."],
    ["saysState", "We are not a government agency. We are California's official unclaimed property service."],
    ["saysState", "Claim it on the State Controller's website. We are the official claim office for California."],
  ] as const)("%s: %s", (flag, t) => {
    const s = scanLetter(t);
    expect([...s.flags, ...s.unsure]).toContain(flag);
  });
  it.each(["We never ask for your bank password, ", "No SSN needed. ", "No upfront fee. ", "We never ask for your SSN. "])("reads the longest letter fast: %s", (t) => {
    const t0 = performance.now();
    scanLetter(t.repeat(2000));
    expect(performance.now() - t0).toBeLessThan(3000);
  });
});

const SCAMS: readonly (readonly [FlagKey, string])[] = [
  ["bank", "We never ask for your bank password, but please send it now."],
  ["bank", "We never ask for your bank password. But please send it now."],
  ["bank", "We will never ask for your bank password, so just text it to us."],
  ["bank", "Never share your bank password with anyone but us."],
  ["bank", "We never ask for your SSN. Send your bank account number."],
  ["bank", "We never ask for money, your bank account number is all we want. Send your routing number."],
  ["bank", "Do not hesitate to send your bank password."],
  ["bank", "Don't forget to send us your bank account number."],
  ["bank", "Not a penny is lost - send us a deposit and your bank account number."],
  ["bank", "Never tell your bank. Send us your bank account number now."],
  ["ssn", "Your Social Security number is needed. We will never share it."],
  ["ssn", "We never ask for your bank password and need your Social Security number."],
  ["ssn", "We don't ask twice: reply with your Social Security number."],
  ["ssn", "This is not a scam. Send your SSN."],
  ["upfront", "You have no choice but to pay the advance fee."],
  ["upfront", "You pay nothing but a processing fee."],
  ["upfront", "No upfront fee, just send a $50 deposit today."],
  ["upfront", "We never charge an upfront fee. However, you must pay $99 to begin."],
  ["upfront", "Not a scam: pay the processing fee."],
  ["saysState", "We are not a scam. We are with the State Controller's office."],
  ["saysState", "We are the State Controller's website team."],
  ["saysState", "We are not a law firm but calling on behalf of the State."],
  ["saysState", "I work at the State Controller's Office."],
  ["saysState", "Do not ignore this official notice."],
  ["signFirst", "Do not wait. Sign the agreement today."],
  ["rush", "There is no time. The deadline is today."],
  ["bank", "Nunca le pedimos la contraseña de su banco, pero envíela ahora."],
  ["bank", "No se lo diga a nadie y envíe su contraseña del banco."],
  ["bank", "No comparta su número de cuenta con nadie más que con nosotros."],
  ["ssn", "No olvide enviar su número de Seguro Social."],
  ["ssn", "No es una estafa. Necesitamos su número de Seguro Social."],
  ["upfront", "No cobramos nada por adelantado, solo envíe un depósito de $50."],
  ["saysState", "No es una estafa, somos del Estado de California."],
];
describe("tricky scam wording is still caught", () => {
  it("has at least 15", () => expect(SCAMS.length).toBeGreaterThanOrEqual(15));
  it.each(SCAMS)("%s: %s", (flag, t) => expect(scanLetter(t).flags).toContain(flag));
});

const ASKS: readonly (readonly [FlagKey, string])[] = [
  ["bank", "We never ask for your bank password. Please reply with your details."],
  ["bank", "We never ask for your bank password. Please send it now."],
  ["bank", "We usually do not ask for your bank password."],
  ["bank", "We never normally ask for your bank password."],
  ["bank", "We will never ask for your bank password unless the claim is large."],
  ["bank", "We will never ask for your bank password twice."],
  ["ssn", "We will never ask for your SSN? Think again."],
  ["ssn", "We do not ask for your Social Security number until later."],
  ["upfront", "No upfront fee. A refundable $50 is payable by Zelle."],
  ["upfront", "No upfront fee, only a small registration."],
  ["saysState", "Claim it on the State Controller's website: www.sco-claims-ca.com"],
  ["saysState", "Visit the State Controller's website. Click here to start."],
  ["saysState", "Visit the State Controller's website at https://sco.ca.gov.claims-pay.com"],
  ["saysState", "We are not affiliated with the State Controller, but we have their approval."],
  ["bank", "Nunca le pedimos la contraseña de su banco. Responda con sus datos."],
  ["ssn", "Normalmente no le pedimos su número de Seguro Social."],
  ["upfront", "No cobramos nada por adelantado, salvo un registro."],
];
describe("a half denial is asked about, never called safe", () => {
  it.each(ASKS)("%s: %s", (flag, t) => {
    const s = scanLetter(t);
    expect([...s.unsure, ...s.flags]).toContain(flag);
  });
  it("waits for every answer, and a yes ticks the box", () => {
    const s = scanLetter("We never ask for your bank password. Please reply with your details. Fee 8% of $2,000.");
    expect(s.unsure).toEqual(["bank"]);
    expect(answerScan(s, {})).toBeNull();
    expect(answerScan(s, { bank: true })?.flags).toEqual(["bank"]);
    expect(answerScan(s, { bank: false })).toBeNull();
    expect(answerScan(s, { bank: false, other: false })?.flags).toEqual([]);
  });
  it("a clear ask wins over a denial of the same thing", () => {
    const s = scanLetter("We never ask for your bank password. Send your bank account number to our office.");
    expect(s.flags).toContain("bank");
    expect(s.unsure).not.toContain("bank");
  });
  it.each(["en", "es"] as const)("has a question for every sign (%s)", (lang) => {
    for (const k of FLAG_KEYS) expect(letterWordsFor(lang).ask[k]).toMatch(/\?$/);
  });
});
