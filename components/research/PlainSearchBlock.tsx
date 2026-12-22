// "Compared with a plain name search" on /research and /es/research. Every number is read from
// analysis/baseline/results.json (made by `npx tsx analysis/baseline/run.ts`). Server component.
import results from "@/analysis/baseline/results.json";

type Lang = "en" | "es";

interface Nums {
  found: string; groups: string; foundDollars: string; dollars: string; other: string; otherDollars: string;
  extraProps: string; extraDollars: string; wrong: string; sameCity: string; sameCityLabelled: string;
}

const WORDS = {
  en: {
    title: "Compared with a plain name search",
    lines: (n: Nums) => [
      `A plain name search finds ${n.found} of Owed's ${n.groups} Confirmed groups (${n.foundDollars} of ${n.dollars}). Owed finds the other ${n.other} (${n.otherDollars}), mostly where one side adds "THE", "INC" or a short form like "ASSN".`,
      `But the plain search does not know when to stop. On the same State file it also returns ${n.extraProps} more properties (${n.extraDollars}) that Owed did not confirm. In ${n.wrong} of them the name belongs to several groups, or Owed already matched the money to a different group.`,
      `For most of the rest nobody can tell yet. ${n.sameCity} are in the group's own city and only the ZIP or street disagrees. The ${n.sameCityLabelled} of those that two AI reviewers checked (not a random sample) all looked real, so some of that money is probably real too.`,
    ],
    how: "The plain search: the IRS legal name, in capital letters, with punctuation removed, must equal the State owner name. City is ignored. Script and full report: analysis/baseline/ in the code.",
  },
  es: {
    title: "Comparado con una búsqueda simple por nombre",
    lines: (n: Nums) => [
      `Una búsqueda simple por nombre encuentra ${n.found} de los ${n.groups} grupos Confirmados de Owed (${n.foundDollars} de ${n.dollars}). Owed encuentra los otros ${n.other} (${n.otherDollars}), sobre todo cuando un lado agrega "THE", "INC" o una forma corta como "ASSN".`,
      `Pero la búsqueda simple no sabe cuándo parar. En el mismo archivo del Estado también da ${n.extraProps} propiedades más (${n.extraDollars}) que Owed no confirmó. En ${n.wrong} de ellas el nombre es de varios grupos, o Owed ya unió ese dinero a otro grupo.`,
      `Para la mayoría de las demás nadie puede saberlo todavía. ${n.sameCity} están en la ciudad del grupo y solo no coincide el código postal o la calle. Las ${n.sameCityLabelled} que revisaron dos revisores de IA (no es una muestra al azar) parecían todas reales, así que parte de ese dinero probablemente también es real.`,
    ],
    how: "La búsqueda simple: el nombre legal del IRS, en mayúsculas y sin signos, debe ser igual al nombre del dueño en el archivo del Estado. No mira la ciudad. El script y el informe completo están en analysis/baseline/ del código.",
  },
} as const;

function category(id: string) {
  return results.part2.categories.find((c) => c.category === id) ?? null;
}

export function plainSearchNumbers(lang: Lang): Nums | null {
  const p1 = results.part1;
  const p2 = results.part2;
  const shared = category("name_shared_by_several_groups");
  const other = category("published_for_other_group");
  const same = category("one_group_same_city");
  if (!same || same.labelled.different > 0 || same.labelled.cantTell > 0) return null; // the wording needs "all real"
  const loc = lang === "es" ? "es-US" : "en-US";
  const int = (x: number) => x.toLocaleString(loc);
  const cash = (x: number) => x.toLocaleString(loc, { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  const millions = (x: number) => (lang === "es" ? `${(x / 1e6).toLocaleString(loc, { maximumFractionDigits: 2 })} millones de dólares` : `$${(x / 1e6).toFixed(2)} million`);
  return {
    found: int(p1.foundGroups), groups: int(p1.groups), foundDollars: cash(p1.foundDollars), dollars: cash(p1.dollars),
    other: int(p1.missedGroups), otherDollars: cash(p1.missedGroupsDollars),
    extraProps: int(p2.extraProperties), extraDollars: millions(p2.extraDollars),
    wrong: int((shared?.properties ?? 0) + (other?.properties ?? 0)),
    sameCity: int(same.properties), sameCityLabelled: int(same.labelled.same),
  };
}

export function PlainSearchBlock({ lang }: { lang: Lang }) {
  const n = plainSearchNumbers(lang);
  if (!n) return null;
  const w = WORDS[lang];
  return (
    <section aria-labelledby="plain-search-title" className="max-w-3xl space-y-3 rounded-2xl bg-gray-tint p-5" data-testid="plain-search">
      <h3 id="plain-search-title" className="text-xl font-semibold">{w.title}</h3>
      {w.lines(n).map((l, i) => <p key={i} className="text-lg" data-testid={`plain-search-${i + 1}`}>{l}</p>)}
      <p className="text-base text-quiet">{w.how}</p>
    </section>
  );
}
