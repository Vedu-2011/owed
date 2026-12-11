// The engine writes short reason lines ("Exact name match with IRS NAME"). These turn the known ones into plain
// words in English or Spanish. A line we don't know is shown as it is, marked as English.
import type { Lang } from "@/lib/ui/strings";

export interface WhyLine { text: string; lang: Lang }

type Rule = [RegExp, (m: RegExpMatchArray) => Record<Lang, string>];

const RULES: Rule[] = [
  [/^Same city$/, () => ({ en: "Same city", es: "Misma ciudad" })],
  [/^Same ZIP$/, () => ({ en: "Same ZIP code", es: "Mismo código postal" })],
  [/^Same street$/, () => ({ en: "Same street address", es: "Misma dirección" })],
  [/^The name and a strong address detail agree$/, () => ({ en: "The name and the address both agree", es: "El nombre y la dirección coinciden" })],
  [/^The names are close and the city agrees$/, () => ({ en: "The names are close and the city is the same", es: "Los nombres se parecen y la ciudad es la misma" })],
  [/^Exact name match with IRS NAME$/, () => ({ en: "Exactly the same name as on the IRS list", es: "El mismo nombre exacto que en la lista del IRS" })],
  [/^Exact name match with IRS SORT_NAME$/, () => ({ en: "Exactly the same as the group's second name on the IRS list", es: "Igual al segundo nombre del grupo en la lista del IRS" })],
  [/^Expanded the ([A-Z]+) short form$/, (m) => ({ en: `Same name once "${m[1]}" is spelled out`, es: `Mismo nombre al escribir "${m[1]}" completo` })],
  [/^Name score with IRS (?:NAME|SORT_NAME) is ([\d.]+)$/, (m) => ({ en: `The names are ${m[1]} out of 100 alike`, es: `Los nombres se parecen ${m[1]} de 100` })],
];

export function plainWhy(line: string, lang: Lang): WhyLine {
  for (const [re, words] of RULES) {
    const m = line.match(re);
    if (m) return { text: words(m)[lang], lang };
  }
  return { text: line, lang: "en" };
}

/** For the record at `index`, the property ID of the first earlier record in `list` with the exact same reasons, or null.
 * Lets the group page show the reasons once instead of the same box on every card. */
export function sameReasonsAs(list: readonly { propertyId: string; why: readonly string[] }[], index: number): string | null {
  const key = JSON.stringify(list[index]?.why ?? null);
  const earlier = list.slice(0, index).find((m) => JSON.stringify(m.why) === key);
  return earlier ? earlier.propertyId : null;
}
