// The proof panel and the "other groups in this town" list for a group page. Server components.
import { doubtOf } from "@/lib/check/doubt";
import { DOUBT_TAG } from "@/lib/ui/doubt-words";
import Link from "next/link";
import { Check, Minus, X } from "lucide-react";
import { KindIcon } from "@/components/home/KindIcon";
import type { Org, Property } from "@/lib/schema";
import { HOME_STRINGS } from "@/lib/ui/home-strings";
import { kindGroupOf, type GroupRow } from "@/lib/ui/home-data";
import { formatDollars } from "@/lib/ui/money";
import { ORG_STRINGS } from "@/lib/ui/org-strings";
import { proofRows, type ProofVerdict } from "@/lib/ui/proof";
import type { Lang } from "@/lib/ui/strings";

const VERDICT_STYLE: Record<ProofVerdict, { cls: string; icon: React.ReactNode }> = {
  same: { cls: "bg-green-tint text-green-ink", icon: <Check aria-hidden="true" className="size-5 shrink-0" /> },
  same_after_cleanup: { cls: "bg-green-tint text-green-ink", icon: <Check aria-hidden="true" className="size-5 shrink-0" /> },
  close: { cls: "bg-amber-tint text-amber-ink", icon: <span aria-hidden="true" className="w-5 shrink-0 text-center font-bold">≈</span> },
  different: { cls: "bg-rose-tint text-rose-ink", icon: <X aria-hidden="true" className="size-5 shrink-0" /> },
  missing: { cls: "bg-gray-tint text-gray-ink", icon: <Minus aria-hidden="true" className="size-5 shrink-0" /> },
  not_counted: { cls: "bg-gray-tint text-gray-ink", icon: <Minus aria-hidden="true" className="size-5 shrink-0" /> },
};

const CELL = "block px-4 py-1 md:table-cell md:py-4 md:align-top";
const LABEL = "md:hidden block text-[15px] font-semibold text-quiet";

export function ProofPanel({ org, property, why, lang }: { org: Org; property: Property; why: readonly string[]; lang: Lang }) {
  const o = ORG_STRINGS[lang];
  const rows = proofRows(org, property, why);
  return (
    <section aria-labelledby="proof-title" className="space-y-5" data-testid="proof-panel">
      <div className="space-y-2">
        <h2 id="proof-title" className="font-heading text-3xl sm:text-4xl">{o.proofTitle}</h2>
        <p className="max-w-2xl text-lg text-quiet">{o.proofSub}</p>
      </div>
      <table className="block w-full overflow-hidden rounded-2xl bg-white text-left text-lg shadow-[0_1px_2px_rgb(28_36_32/.06),0_4px_16px_rgb(28_36_32/.06)] md:table">
        <thead className="hidden md:table-header-group">
          <tr className="bg-field text-base">
            <th scope="col" className="px-4 py-3">{o.partCol}</th>
            <th scope="col" className="px-4 py-3">{o.stateRecord}</th>
            <th scope="col" className="px-4 py-3">{o.irsRecord}</th>
            <th scope="col" className="px-4 py-3">{o.matchCol}</th>
          </tr>
        </thead>
        <tbody className="block md:table-row-group">
          {rows.map((r, i) => {
            const style = VERDICT_STYLE[r.verdict];
            return (
              <tr key={r.field} className={`block py-3 md:table-row md:py-0 ${i % 2 ? "bg-paper" : ""}`} data-proof={r.field} data-verdict={r.verdict}>
                <th scope="row" className={`${CELL} font-semibold`}>{o.fields[r.field]}</th>
                <td className={CELL}><span className={LABEL}>{o.stateRecord}</span>{r.stateHidden ? <span>{r.verdict === "same" ? o.streetHiddenChecked : o.streetHidden}</span> : <span lang="en">{r.state ?? o.empty}</span>}</td>
                <td className={CELL}><span className={LABEL}>{o.irsRecord}</span><span lang="en">{r.irs ?? o.empty}</span></td>
                <td className={`${CELL} pt-2`}>
                  <span className={`inline-flex items-start gap-2 rounded-lg px-3 py-1.5 text-base font-semibold ${style.cls}`}>{style.icon}{o.verdicts[r.verdict]}</span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}

export function RelatedGroups({ rows, town, lang, orgBase }: { rows: readonly GroupRow[]; town: string; lang: Lang; orgBase: string }) {
  const o = ORG_STRINGS[lang];
  const h = HOME_STRINGS[lang];
  return (
    <section aria-labelledby="related-title" className="space-y-4" data-testid="related-groups">
      <h2 id="related-title" className="font-heading text-2xl sm:text-3xl">{o.relatedTitle(town)}</h2>
      {rows.length === 0 ? <p className="text-lg text-quiet">{o.relatedNone}</p> : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {rows.map((g) => (
            <li key={g.ein}>
              <Link
                href={`${orgBase}/${g.ein}`}
                className="flex min-h-12 items-center justify-between gap-4 rounded-xl bg-white p-4 shadow-[0_1px_2px_rgb(28_36_32/.06),0_4px_16px_rgb(28_36_32/.06)] hover:bg-green-tint focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus"
              >
                <span className="min-w-0">
                  <span className="block font-semibold leading-snug" lang="en">{g.name}</span>
                  <span className="flex items-center gap-2 text-base text-quiet"><KindIcon group={kindGroupOf(g.kind)} />{h.kinds[kindGroupOf(g.kind)]}</span>
                </span>
                <span className="shrink-0 text-right">
                  {doubtOf(g.ein)
                    ? <span className="text-base text-quiet">{DOUBT_TAG[lang]}</span>
                    : g.dollars > 0
                    ? <span className="font-heading text-xl tabular-nums text-money">{formatDollars(g.dollars)}</span>
                    : <span className="text-base text-quiet">{h.noConfirmedYet}</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
