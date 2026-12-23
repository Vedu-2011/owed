// The action card: three states (Confirmed / Likely / none), English + Spanish, and the data it is built from.
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { ActionResult } from "@/components/home/ActionResult";
import { actionFrom, type ActionData } from "@/lib/check/action";
import { ACTION_EN, ACTION_ES } from "@/lib/ui/action-strings";
import type { OrgResult } from "@/lib/schema";

const prop = (id: string, amount: number | null, claimState = "none") => ({ id, amount, claimState, type: "CK01: CASHIER'S CHECKS", holder: "A BANK", ownerName: "X", reportedOn: null });
const match = (propertyId: string, tier: string) => ({ propertyId, tier, why: [] });
const result = (properties: unknown[], matches: unknown[]) => ({
  org: { ein: "123456789", name: "SOMIS TEST CHURCH", altName: null, city: "Somis", county: null, kind: "faith" },
  properties, matches, fileDate: "2026-12-02",
}) as unknown as OrgResult;

describe("actionFrom", () => {
  it("Confirmed: adds unpaid Confirmed cash in cents, lists each ID once, biggest first", () => {
    const a = actionFrom(result(
      [prop("a", 1000.1), prop("b", 314.1), prop("c", 50, "paid"), prop("d", 9999)],
      [match("a", "confirmed"), match("b", "confirmed"), match("c", "confirmed"), match("d", "likely"), match("a", "confirmed")],
    ));
    expect(a.state).toBe("confirmed");
    expect(a.confirmedCents).toBe(131_420);
    expect(a.count).toBe(2);
    expect(a.ids.map((x) => x.id)).toEqual(["a", "b"]);
    expect(a.likelyCount).toBe(1);
  });
  it("Likely only: no money headline, no IDs, the Likely records are counted", () => {
    const a = actionFrom(result([prop("d", 9999), prop("e", 5, "paid")], [match("d", "likely"), match("e", "likely")]));
    expect(a).toMatchObject({ state: "likely", confirmedCents: 0, count: 0, likelyCount: 1 });
    expect(a.ids).toEqual([]);
  });
  it("Can't tell only or nothing: state none", () => {
    expect(actionFrom(result([prop("d", 9999)], [match("d", "cant_tell")])).state).toBe("none");
    expect(actionFrom(result([], [])).state).toBe("none");
  });
  it("Confirmed records with no dollar amount do not make a money headline", () => {
    expect(actionFrom(result([prop("a", null)], [match("a", "confirmed")])).state).toBe("none");
  });
  it("counts Confirmed records with no dollar amount, so the card does not say 'no match'", () => {
    expect(actionFrom(result([prop("a", null)], [match("a", "confirmed")])).noAmountCount).toBe(1);
    expect(actionFrom(result([prop("a", null), prop("b", 5)], [match("a", "confirmed"), match("b", "confirmed")])).noAmountCount).toBe(0);
  });
  it("adds up the part where a claim is already started and marks those IDs", () => {
    const a = actionFrom(result([prop("a", 100, "pending"), prop("b", 40)], [match("a", "confirmed"), match("b", "confirmed")]));
    expect(a).toMatchObject({ confirmedCents: 14_000, startedCents: 10_000 });
    expect(a.ids).toEqual([{ id: "a", cents: 10_000, started: true }, { id: "b", cents: 4_000 }]);
  });
});

const confirmed: ActionData = {
  ein: "123456789", name: "SOMIS TEST CHURCH", city: "Somis", state: "confirmed", confirmedCents: 131_420, count: 7,
  ids: Array.from({ length: 7 }, (_, i) => ({ id: `100000000${i}`, cents: 1000 - i })), startedCents: 0, noAmountCount: 0, likelyCount: 0, fileDate: "2026-12-02",
};
const likely: ActionData = { ...confirmed, state: "likely", confirmedCents: 0, count: 0, ids: [], likelyCount: 2 };
const none: ActionData = { ...likely, state: "none", likelyCount: 0 };

describe("ActionResult", () => {
  it("Confirmed (EN): found line, kit button, board note, next step, IDs, ClaimIt link, offer link", () => {
    const html = renderToStaticMarkup(<ActionResult data={confirmed} lang="en" headingId="t" fullPageHref="/org/123456789" />);
    expect(html).toContain("Found it: the State is holding ");
    expect(html).toContain("$1,314.20");
    expect(html).toContain("(7 payments, Confirmed).");
    expect(html).toContain('href="/check/packet?org=123456789"');
    expect(html).toContain("Print / save the claim kit");
    expect(html).toContain('href="/check/packet?org=123456789#board-note"');
    expect(html).toContain("Next step:");
    expect(html).toContain('href="https://claimit.ca.gov/"');
    expect(html).toContain('href="/check?amount=1314.20&amp;org=123456789"');
    expect(html).toContain('href="/org/123456789"');
    expect(html).toContain("Never pay anyone to claim.");
  });
  it("shows 5 IDs with copy buttons and the rest inside a plain <details>", () => {
    const html = renderToStaticMarkup(<ActionResult data={confirmed} lang="en" headingId="t" />);
    expect((html.match(/data-testid="action-id"/g) ?? []).length).toBe(7);
    expect(html).toContain("<details>");
    expect(html).toContain("Show 2 more IDs");
    expect(html).toContain('aria-label="Copy State ID 1000000000"');
    expect(html).toContain("Copy all IDs");
  });
  it("one payment reads 'payment', not 'payments'", () => {
    const one = { ...confirmed, count: 1, ids: confirmed.ids.slice(0, 1) };
    const html = renderToStaticMarkup(<ActionResult data={one} lang="en" headingId="t" />);
    expect(html).toContain("(1 payment, Confirmed).");
    expect(html).not.toContain("Copy all IDs");
    expect(html).not.toContain("<details>");
  });
  it("Confirmed (ES): same pieces in Spanish, group name stays English, links go to /es", () => {
    const html = renderToStaticMarkup(<ActionResult data={confirmed} lang="es" headingId="t" />);
    expect(html).toContain("Lo encontré: el Estado tiene ");
    expect(html).toContain('<span lang="en">SOMIS TEST CHURCH</span>');
    expect(html).toContain('href="/es/check/packet?org=123456789"');
    expect(html).toContain("Siguiente paso:");
    expect(html).toContain('href="/es/check?amount=1314.20&amp;org=123456789"');
    expect(html).toContain("Nunca le pague a nadie para reclamar.");
  });
  it.each([["en"], ["es"]] as const)("Likely (%s): says it could not confirm, no kit, no money, no ClaimIt claim button", (lang) => {
    const html = renderToStaticMarkup(<ActionResult data={likely} lang={lang} headingId="t" />);
    expect(html).toContain('data-state="likely"');
    expect(html).toContain(lang === "en" ? "I couldn&#x27;t confirm this group&#x27;s money." : "No pude confirmar el dinero de este grupo.");
    expect(html).not.toContain("check/packet");
    expect(html).not.toContain("$");
    expect(html).toContain('href="https://claimit.ca.gov/"');
  });
  it.each([["en"], ["es"]] as const)("none (%s): plain 'no match is not owed nothing' and a way to search the State", (lang) => {
    const html = renderToStaticMarkup(<ActionResult data={none} lang={lang} headingId="t" />);
    expect(html).toContain('data-state="none"');
    expect(html).toContain(lang === "en" ? "No match is not the same as owed nothing." : "Que no haya coincidencia no significa que no le deban nada.");
    expect(html).not.toContain("check/packet");
    expect(html).not.toContain("Found it");
  });
  it.each([["en", "already started on"], ["es", "ya hay un reclamo iniciado por"]] as const)("a started claim is said on the card (%s)", (lang, words) => {
    const all = renderToStaticMarkup(<ActionResult data={{ ...confirmed, startedCents: confirmed.confirmedCents }} lang={lang} headingId="t" />);
    expect(all).toContain(`${words} ${lang === "en" ? "all of this money" : "todo este dinero"}`);
    const some = renderToStaticMarkup(<ActionResult data={{ ...confirmed, startedCents: 5_000 }} lang={lang} headingId="t" />);
    expect(some).toContain(`${words} $50.00`);
    expect(renderToStaticMarkup(<ActionResult data={confirmed} lang={lang} headingId="t" />)).not.toContain("action-started");
  });
  it.each([["en", "no dollar amount (Confirmed)"], ["es", "sin una cantidad en dólares (Confirmado)"]] as const)("a Confirmed record with no amount is not called 'no match' (%s)", (lang, words) => {
    const html = renderToStaticMarkup(<ActionResult data={{ ...none, noAmountCount: 1 }} lang={lang} headingId="t" />);
    expect(html).toContain(words);
    expect(html).not.toContain(lang === "en" ? "No match is not" : "Que no haya coincidencia");
  });
  it("English and Spanish strings have the same keys", () => {
    expect(Object.keys(ACTION_ES).sort()).toEqual(Object.keys(ACTION_EN).sort());
  });
});
