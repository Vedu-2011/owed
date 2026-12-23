// /research: the findings, the size chart, the detection note, open questions with the data each needs, and the cite box.
// Server components. Everything here is words + numbers from the data files; the chart also writes every value as text.
import type { BandRow, Citation, FindingNumbers } from "@/lib/ui/research-findings";
import type { LabStrings, Fmt } from "@/lib/ui/research-lab-strings";
import { CARD, bandLabel, int, num2, pct, type Lang } from "./ResearchTables";

export function makeFmt(lang: Lang): Fmt {
  const one = (x: number) => new Intl.NumberFormat(lang === "es" ? "es-US" : "en-US", { maximumFractionDigits: 1 }).format(x);
  return {
    pct: (x) => pct(x, lang, 2),
    int: (n) => int(n, lang),
    odds: (r) => `${num2(r.value, lang)} (${num2(r.lo, lang)} ${lang === "es" ? "a" : "to"} ${num2(r.hi, lang)})`,
    times: (x) => `${x >= 10 ? int(Math.round(x), lang) : one(x)} ${lang === "es" ? "veces" : "times"}`,
  };
}

const LINK = "inline-flex min-h-12 items-center text-lg font-semibold text-money underline underline-offset-4 hover:no-underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus";

/** Three plain sentences, one per finding. The longer cards and cautions sit in a fold below. */
export function Findings({ n, lab, lang }: { n: FindingNumbers; lab: LabStrings; lang: Lang }) {
  const f = makeFmt(lang);
  const items = lab.findings(n, f);
  return (
    <div className="space-y-4">
      <ol className="max-w-3xl space-y-4" data-testid="findings-plain">
        {items.map((x, i) => (
          <li key={x.title} className="flex gap-4" data-testid={`finding-plain-${i + 1}`}>
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-money font-heading text-lg text-white" aria-hidden="true">{i + 1}</span>
            <span className="font-heading text-xl leading-snug sm:text-2xl">{x.plain}</span>
          </li>
        ))}
      </ol>
      <details className="group" data-testid="findings-details">
        <summary className={`${LINK} cursor-pointer`}>{lab.detailsLabel}</summary>
        <ol className="mt-4 grid gap-4 lg:grid-cols-3" data-testid="findings">
          {items.map((x, i) => (
            <li key={x.title} className={`${CARD} space-y-3`} data-testid={`finding-${i + 1}`}>
              <h3 className="text-xl font-semibold leading-snug"><span className="mr-2 text-money">{i + 1}.</span>{x.title}</h3>
              <p className="text-lg">{x.body}</p>
              <p className="rounded-xl bg-amber-tint p-3 text-base text-amber-ink">{x.caution}</p>
            </li>
          ))}
        </ol>
      </details>
    </div>
  );
}

/** Bars (share) with a dark whisker (95% range). The scale is shared, so bars are honest. Values are also text. */
export function SizeChart({ rows, lab, lang }: { rows: BandRow[]; lab: LabStrings; lang: Lang }) {
  if (rows.length === 0) return null;
  const f = makeFmt(lang);
  const max = Math.max(...rows.map((r) => r.hi));
  const at = (x: number) => `${Math.min(100, (x / max) * 100)}%`;
  const first = rows[0];
  const last = rows[rows.length - 1];
  return (
    <figure className={`${CARD} space-y-4`} data-testid="size-chart">
      <figcaption className="space-y-1">
        <span className="block text-xl font-semibold">{lab.chartTitle}</span>
        <span className="block text-base text-quiet">{lab.chartHow}</span>
      </figcaption>
      <p className="sr-only">{lab.chartAlt(f.pct(first.rate), f.pct(last.rate))}</p>
      <ul className="space-y-3">
        {rows.map((r) => (
          <li key={r.id} className="space-y-1" data-testid={`band-${r.id}`}>
            <span className="block text-base font-semibold">{bandLabel("size-income", r.id, r.label, lang)}</span>
            <span className="relative block h-5 w-full rounded-md bg-field" aria-hidden="true">
              <span className="absolute inset-y-0 left-0 rounded-md bg-money" style={{ width: at(r.rate) }} />
              <span className="absolute top-1/2 h-1 -translate-y-1/2 bg-ink" style={{ left: at(r.lo), width: `calc(${at(r.hi)} - ${at(r.lo)})` }} />
            </span>
            <span className="block text-base tabular-nums text-quiet">{lab.chartRow(f.int(r.confirmed), f.int(r.orgs), f.pct(r.rate), f.pct(r.lo), f.pct(r.hi))}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}

export function Detection({ n, lab, lang }: { n: FindingNumbers; lab: LabStrings; lang: Lang }) {
  const paras = lab.detection(n, makeFmt(lang));
  return (
    <div className="max-w-3xl space-y-3" data-testid="detection-note">
      <h3 className="text-xl font-semibold">{lab.detectionTitle}</h3>
      {paras.map((p) => <p key={p} className="text-lg">{p}</p>)}
    </div>
  );
}

export function OpenQuestions({ lab }: { lab: LabStrings }) {
  return (
    <ol className="grid gap-4 md:grid-cols-2" data-testid="open-questions">
      {lab.open.map((q, i) => (
        <li key={q.title} className={`${CARD} flex gap-4`}>
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-money font-heading text-lg text-white" aria-hidden="true">{i + 1}</span>
          <span className="space-y-2">
            <span className="block text-xl font-semibold">{q.title}</span>
            <span className="block text-lg">{q.body}</span>
            <span className="block rounded-xl bg-field p-3 text-base"><strong>{lab.openData}</strong> {q.data}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

export function bibtex(c: Citation): string {
  return `@dataset{owed_${c.year},\n  author  = {Mellamputi, Vedhanth},\n  title   = {${c.title}},\n  year    = {${c.year}},\n  version = {${c.version}},\n  url     = {${c.url}}\n}`;
}

export function CiteBox({ c, lab, hasFile }: { c: Citation; lab: LabStrings; hasFile: boolean }) {
  return (
    <div className="max-w-3xl space-y-3" data-testid="citation">
      <p className="text-lg">{lab.citeLead}</p>
      <p className="break-words rounded-2xl bg-field p-5 text-base" data-testid="citation-apa">{lab.citeApa(c)}</p>
      <div>
        <p className="text-base font-semibold">{lab.bibtexLabel}</p>
        <pre className="overflow-x-auto rounded-2xl bg-field p-5 font-mono text-sm" tabIndex={0} data-testid="citation-bibtex">{bibtex(c)}</pre>
      </div>
      {hasFile ? <a href="/research/download/CITATION.cff" download="CITATION.cff" className={LINK}>{lab.citeFile}</a> : null}
    </div>
  );
}
