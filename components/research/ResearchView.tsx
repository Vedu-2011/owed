// /research and /es/research: Owed as a research dataset, for a professor. Server component.
// Every number comes from a data file (insights.json, pipeline.json, bench/results.json, docs/DATA-NOTES.md check,
// research/left-behind.json, the download folder). Parts whose file is not there yet show a plain "coming soon".
import { whySameNumbers } from "@/lib/ui/pipeline";
import Link from "next/link";
import { AwardLine } from "@/components/award-line";
import { SampleNote } from "@/components/sample-note";
import type { AccuracyCheck, DownloadFile, LeftBehind, ResearchFacts } from "@/lib/ui/research";
import { DOWNLOADS } from "@/lib/ui/research";
import { REPO_URL, RESEARCH_EN, type ResearchStrings } from "@/lib/ui/research-strings";
import { formatDate, formatDollars } from "@/lib/ui/money";
import { findingNumbers, readCitation, sizeBands } from "@/lib/ui/research-findings";
import { LAB_EN, LAB_ES } from "@/lib/ui/research-lab-strings";
import { PlainSearchBlock } from "./PlainSearchBlock";
import { RecallLead } from "./RecallLead";
import { makeFmt, CiteBox, Detection, Findings, OpenQuestions, SizeChart } from "./ResearchFindings";
import { CARD, ChecksTable, LeftBehindBlock, SourcesTable, int, type Lang } from "./ResearchTables";

const LINK = "inline-flex min-h-12 items-center text-lg font-semibold text-money underline underline-offset-4 hover:no-underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus";
const BUTTON = "inline-flex min-h-12 items-center justify-center rounded-xl bg-money px-5 text-lg font-semibold text-white hover:bg-money/90 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus";

function Section({ id, title, sub, children }: { id: string; title: string; sub?: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="space-y-5">
      <div className="max-w-3xl space-y-2">
        <h2 id={id} className="font-heading text-3xl leading-tight sm:text-4xl">{title}</h2>
        {sub ? <p className="text-lg text-quiet">{sub}</p> : null}
      </div>
      {children}
    </section>
  );
}

function Soon({ text, testId }: { text: string; testId: string }) {
  return <p className="max-w-3xl rounded-2xl bg-amber-tint p-5 text-lg text-amber-ink" data-testid={testId}>{text}</p>;
}

function size(bytes: number, lang: Lang): string {
  const kb = bytes / 1024;
  const f = new Intl.NumberFormat(lang === "es" ? "es-US" : "en-US", { maximumFractionDigits: kb < 10 ? 1 : 0 });
  return kb >= 1024 ? `${f.format(kb / 1024)} MB` : `${f.format(Math.max(0.1, kb))} KB`;
}

function Downloads({ files, t, lang }: { files: DownloadFile[]; t: ResearchStrings; lang: Lang }) {
  const byId = new Map(files.map((f) => [f.id, f]));
  return (
    <ul className="grid gap-4 md:grid-cols-2" data-testid="downloads">
      {DOWNLOADS.map((d) => {
        const f = byId.get(d.id);
        const words = t.downloadNames[d.id];
        return (
          <li key={d.id} className={`${CARD} flex flex-col gap-3`} data-testid={`download-${d.id}`} data-ready={f ? "yes" : "no"}>
            <span className="space-y-1">
              <span className="block text-xl font-semibold">{words.name}</span>
              <span className="block text-base text-quiet">{words.what}</span>
            </span>
            {f ? (
              <span className="mt-auto space-y-2">
                <a href={f.href} download={f.file} className={BUTTON}>{`${f.file} · ${t.fileFacts(size(f.bytes, lang))}`}</a>
                {f.sha256 ? (
                  <span className="block break-all font-mono text-xs text-quiet">{t.shaLabel} {f.sha256}</span>
                ) : null}
              </span>
            ) : (
              <span className="mt-auto inline-flex min-h-12 items-center rounded-xl bg-field px-5 text-lg font-semibold text-quiet">{t.downloadSoon}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export interface ResearchViewProps {
  facts: ResearchFacts | null;
  checks: AccuracyCheck[];
  downloads: DownloadFile[];
  leftBehind: LeftBehind | null;
  t?: ResearchStrings;
  lang?: Lang;
}

export function ResearchView({ facts, checks, downloads, leftBehind, t = RESEARCH_EN, lang = "en" }: ResearchViewProps) {
  const other: Lang = lang === "es" ? "en" : "es";
  const p = facts?.pipeline ?? null;
  const steps = t.steps({
    pairs: p ? int(p.pairsScored, lang) : null,
    ifAll: p ? int(p.pairsIfAll, lang) : null,
    confirmed: p ? int(p.tiers.confirmed, lang) : null,
    likely: p ? int(p.tiers.likely, lang) : null,
    cantTell: p ? int(p.tiers.cantTell, lang) : null,
    rerunSame: p?.twice ? p.twice.onlyInFirst + p.twice.onlyInSecond === 0 : null,
  });
  const hasValidation = downloads.some((d) => d.id === "validation");
  const fileDate = facts ? formatDate(facts.fileDate, lang) : null;
  const lab = lang === "es" ? LAB_ES : LAB_EN;
  const numbers = leftBehind ? findingNumbers(leftBehind) : null;
  const citation = readCitation();
  const has = (id: string) => downloads.some((d) => d.id === id);
  const headerLinks = [
    has("paper") ? { href: "/research/download/PAPER.pdf", label: lab.headerLinks.paper } : null,
    has("report") ? { href: "/research/download/REPORT.md", label: lab.headerLinks.report } : null,
    { href: "#downloads-title", label: lab.headerLinks.data },
    citation ? { href: "#cite", label: lab.headerLinks.cite } : null,
  ].filter((x): x is { href: string; label: string } => x !== null);
  return (
    <div lang={lang} className="space-y-14 text-[17px] leading-relaxed text-ink xl:text-[19px]">
      <header className="max-w-4xl space-y-4" data-testid="lab-header">
        <a href={t.switchLink.href} lang={other} hrefLang={other} className={LINK}>{t.switchLink.label}</a>
        <p className="text-lg font-semibold text-money">{t.kicker}</p>
        <h1 className="font-heading text-[34px] leading-tight sm:text-5xl">{t.h1}</h1>
        <RecallLead lang={lang} />
        {numbers && leftBehind ? (
          <p className="font-heading text-2xl leading-snug sm:text-3xl" data-testid="one-sentence">{lab.oneSentence(numbers, makeFmt(lang))}</p>
        ) : null}
        <p className="text-lg" data-testid="author-line">
          <span className="font-semibold">{lab.author}</span>, {lab.affiliation}
        </p>
        <AwardLine lang={lang} />
        <p className="text-quiet" data-testid="learning-line-top">{t.learningLine}</p>
        {leftBehind ? <p className="text-lg text-quiet" data-testid="data-line">{lab.dataLine(formatDate(leftBehind.dataDates.controllerFile, lang), formatDate(leftBehind.dataDates.irsFile, lang))}</p> : null}
        <p className="text-lg text-quiet">{lab.statusLine}</p>
        <nav aria-label={lab.headerLinks.paper} className="flex flex-wrap gap-x-6" data-testid="header-links">
          {headerLinks.map((l) => <a key={l.href} href={l.href} className={LINK}>{l.label}</a>)}
        </nav>
        <SampleNote lang={lang} />
        <p className="text-xl">{t.intro}</p>
        {facts ? (
          <p className="rounded-2xl bg-green-tint p-5 text-lg font-semibold text-green-ink sm:text-xl" data-testid="research-facts">
            <span className="sr-only">{t.factsCaption}: </span>
            {t.facts(formatDollars(facts.totals.cash, { cents: true }), int(facts.totals.properties, lang), int(facts.totals.groups, lang), formatDate(facts.fileDate, lang), formatDate(facts.irsDate, lang))}
          </p>
        ) : null}
      </header>

      {leftBehind && numbers ? (
        <Section id="left-behind-title" title={t.leftTitle} sub={lab.findingsSub}>
          <p className="max-w-3xl text-lg text-quiet">{lab.findingsHow}</p>
          <Findings n={numbers} lab={lab} lang={lang} />
          <SizeChart rows={sizeBands(leftBehind)} lab={lab} lang={lang} />
          <Detection n={numbers} lab={lab} lang={lang} />
          <div className="flex flex-wrap gap-x-6" data-testid="read-more">
            {has("report") ? <a href="/research/download/REPORT.md" className={LINK}>{lab.reportLink}</a> : null}
            {has("paper") ? <a href="/research/download/PAPER.pdf" className={LINK}>{lab.paperLink}</a> : null}
          </div>
        </Section>
      ) : null}

      <Section id="question" title={t.questionTitle}>
        <div className="max-w-3xl space-y-3">
          <p className="font-heading text-2xl leading-snug">{t.question}</p>
          <p className="text-lg">{t.questionWhy}</p>
        </div>
      </Section>

      <Section id="data" title={t.dataTitle} sub={t.dataSub}>
        {facts ? <SourcesTable facts={facts} t={t} lang={lang} /> : null}
        <p className="max-w-3xl text-lg">{t.noPeople}</p>
      </Section>

      <Section id="method" title={t.methodTitle} sub={t.methodSub}>
        <ol className="max-w-3xl space-y-4" data-testid="method-steps">
          {steps.map((s, i) => (
            <li key={i} className="flex gap-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-money font-heading text-lg text-white" aria-hidden="true">{i + 1}</span>
              <span className="text-lg">{s}</span>
            </li>
          ))}
        </ol>
        {p ? (
          <ul className="max-w-3xl list-disc space-y-2 pl-6 text-lg" data-testid="why-same-numbers">
            {whySameNumbers(p, lang, (x) => int(x, lang)).map((line) => <li key={line}>{line}</li>)}
          </ul>
        ) : null}
        <Link href={t.methodLink.href} className={LINK}>{t.methodLink.label}</Link>
      </Section>

      <Section id="checks" title={t.checksTitle} sub={t.checksSub}>
        <ChecksTable checks={checks} t={t} lang={lang} />
        <p className="max-w-3xl text-lg">{t.checksNote}</p>
        <div className="max-w-3xl space-y-2">
          <h3 className="text-xl font-semibold">{t.recallTitle}</h3>
          {hasValidation ? (
            <p className="text-lg" data-testid="recall-ready">
              {t.recallReady} <a href="/research/download/VALIDATION.md" download="VALIDATION.md" className={LINK}>VALIDATION.md</a>
            </p>
          ) : (
            <Soon text={t.recallSoon} testId="recall-soon" />
          )}
        </div>
        <PlainSearchBlock lang={lang} />
      </Section>

      <Section id="left-tables" title={leftBehind && numbers ? lab.moreTitle : t.leftTitle}>
        {leftBehind ? <LeftBehindBlock d={leftBehind} t={t} lang={lang} tablesLabel={lab.tablesLabel} /> : <Soon text={t.leftSoon} testId="left-soon" />}
      </Section>

      <Section id="downloads-title" title={t.downloadsTitle} sub={t.downloadsSub}>
        <Downloads files={downloads} t={t} lang={lang} />
        <p className="max-w-3xl text-lg">{t.downloadsNote}</p>
      </Section>

      <Section id="limits" title={t.limitsTitle}>
        <ul className="max-w-3xl list-disc space-y-2 pl-6 text-lg" data-testid="limits">
          {t.limits.map((l) => <li key={l}>{l}</li>)}
        </ul>
      </Section>

      <Section id="open" title={t.openTitle} sub={t.openSub}>
        <OpenQuestions lab={lab} />
      </Section>

      <Section id="work" title={t.workTitle}>
        <div className="max-w-3xl space-y-3" data-testid="work-with-me">
          <p className="text-lg">{t.work}</p>
          <a href={REPO_URL} className={LINK}>{t.workLink}</a>
        </div>
      </Section>

      {citation ? (
        <Section id="cite" title={t.citeTitle}>
          <CiteBox c={citation} lab={lab} hasFile={has("citation")} />
        </Section>
      ) : fileDate ? (
        <Section id="cite" title={t.citeTitle}>
          <p className="max-w-3xl break-words rounded-2xl bg-field p-5 font-mono text-base" data-testid="citation">{t.cite(fileDate)}</p>
        </Section>
      ) : null}

      <div className="space-y-3">
        <p className="rounded-2xl bg-rose-tint p-5 text-lg font-semibold text-rose-ink" data-testid="research-safety">{t.safetyLine}</p>
        <p className="text-lg text-quiet" data-testid="learning-line">{t.learningLine}</p>
        <p className="text-base text-quiet">{t.disclosure}</p>
      </div>
    </div>
  );
}
