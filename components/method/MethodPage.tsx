import { whySameNumbers } from "@/lib/ui/pipeline";
import Link from "next/link";
import { AwardLine } from "@/components/award-line";
import { confirmedAccuracy, type BenchResults, type FreshResults, type StreetFoldResults } from "./bench";
import { METHOD_EN, type MethodStrings } from "./content";
import type { Credits } from "./credits";
import type { PipelineStats } from "@/lib/ui/pipeline";
import { EvidenceTable } from "./EvidenceTable";
import { PipelineDiagram } from "./PipelineDiagram";
import { withPipelineFacts } from "./pipeline-facts";
import { pipelineStrings } from "./pipeline-strings";

// Colors and spacing follow docs/design/PLAN.md (hex values until the lead adds shared tokens).
const CARD = "rounded-2xl bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgb(28_36_32/0.06),0_4px_16px_rgb(28_36_32/0.06)]";
const FOCUS = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#B45309]";
const LINK = `inline-flex min-h-11 items-center rounded text-[#0E5A3A] underline decoration-2 underline-offset-4 hover:text-[#0B4A30] ${FOCUS}`;
const H2 = "text-2xl font-semibold sm:text-3xl";
const CHIP: Record<number, string> = { 0: "bg-[#DDEFE4] text-[#0B4A30]", 1: "bg-[#FBEFD3] text-[#6B4200]", 2: "bg-[#ECEAE4] text-[#45484A]" };
const MARK = ["✓", "≈", "?"];

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-4">
      <h2 id={id} className={H2}>{title}</h2>
      {children}
    </section>
  );
}

const SHORT_VERSION = {
  en: {
    title: "The short version",
    lines: [
      "Code makes every match. No AI decides one.",
      "Only Confirmed matches are added into the money total. Likely and Can't tell never are.",
      "People, not computers, make the claim. Owed only points you to the State's free site.",
    ],
  },
  es: {
    title: "La versión corta",
    lines: [
      "El código hace cada coincidencia. Ninguna IA decide una.",
      "Solo las coincidencias Confirmadas se suman al total de dinero. Las Probables y las que no se pueden saber nunca.",
      "Las personas, no las computadoras, hacen el reclamo. Owed solo le indica el sitio gratuito del Estado.",
    ],
  },
} as const;

function ShortVersion({ lang }: { lang: "en" | "es" }) {
  const w = SHORT_VERSION[lang];
  return (
    <section aria-labelledby="short-version" className="max-w-3xl space-y-3 rounded-2xl bg-[#FBEFD3] p-5 text-[#6B4200]" data-testid="method-short-version">
      <h2 id="short-version" className="text-2xl font-semibold">{w.title}</h2>
      <ol className="flex flex-col gap-2 text-lg sm:text-xl">
        {w.lines.map((l) => <li key={l}>{l}</li>)}
      </ol>
    </section>
  );
}

function Files({ t }: { t: MethodStrings }) {
  return (
    <Section id="files" title={t.filesHeading}>
      <p>{t.filesIntro}</p>
      {t.files.map((f) => (
        <div key={f.title} className={CARD}>
          <h3 className="text-xl font-semibold">{f.title}</h3>
          <p className="text-[#55605A]">{f.who}</p>
          <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-[max-content_1fr]">
            {f.rows.map((r) => (
              <div key={r.label} className="contents">
                <dt className="text-[#55605A]">{r.label}</dt>
                <dd className="font-semibold sm:text-right">{r.value}</dd>
              </div>
            ))}
          </dl>
          <ul role="list" className="mt-3 flex flex-col">
            {f.links.map((l) => (
              <li key={l.href}><a href={l.href} className={LINK}>{l.label}</a></li>
            ))}
          </ul>
        </div>
      ))}
    </Section>
  );
}

function Matching({ t }: { t: MethodStrings }) {
  return (
    <Section id="how" title={t.howHeading}>
      <ol role="list" className="flex list-decimal flex-col gap-2 pl-6 marker:font-semibold marker:text-[#0E5A3A]">
        {t.howSteps.map((s) => <li key={s}>{s}</li>)}
      </ol>
      <Link href={t.howLink.href} className={LINK}>{t.howLink.label}</Link>
    </Section>
  );
}

function Pipeline({ lang, stats }: { lang: "en" | "es"; stats: PipelineStats | null }) {
  const p = pipelineStrings(lang, stats);
  return (
    <Section id="pipeline" title={p.heading}>
      <p className="max-w-prose">{p.intro}</p>
      <figure className="flex flex-col gap-3">
        <div className="mx-auto w-full max-w-[480px] lg:hidden" data-testid="pipeline-tall">
          <PipelineDiagram t={p} layout="tall" />
        </div>
        {/* On wide screens the picture spills past the text column so its small words stay readable. */}
        <div className="hidden overflow-hidden rounded-2xl lg:block xl:-mx-24" data-testid="pipeline-wide">
          <PipelineDiagram t={p} layout="wide" />
        </div>
        <figcaption className="sr-only">
          <ol>{p.steps.map((step) => <li key={step}>{step}</li>)}</ol>
        </figcaption>
      </figure>
      {p.reconcile ? <p className="max-w-prose" data-testid="pipeline-reconcile">{p.reconcile}</p> : null}
      {stats ? (
        <ul className="max-w-prose list-disc space-y-2 pl-6" data-testid="pipeline-why-same">
          {whySameNumbers(stats, lang, (x) => x.toLocaleString(lang === "es" ? "es-US" : "en-US")).map((line) => <li key={line}>{line}</li>)}
        </ul>
      ) : null}
      {p.facts.length > 0 ? (
        <>
          <h3 className="mt-2 text-xl font-semibold">{p.factsHeading}</h3>
          <ul role="list" className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {p.facts.map((f) => (
              <li key={f.title} className={CARD}>
                <p className="font-semibold">{f.title}</p>
                <p className="mt-1">{f.body}</p>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </Section>
  );
}

function Tiers({ t }: { t: MethodStrings }) {
  return (
    <Section id="tiers" title={t.tiersHeading}>
      <ul role="list" className="flex flex-col gap-3">
        {t.tiers.map((tier, i) => (
          <li key={tier.name} className={CARD}>
            <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-base font-semibold ${CHIP[i]}`}>
              <span aria-hidden>{MARK[i]}</span>{tier.name}
            </span>
            <p className="mt-2">{tier.line}</p>
            <p className="mt-1 font-semibold">{tier.counts}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function MissList({ t, misses }: { t: MethodStrings; misses: BenchResults["misses"] }) {
  if (misses.length === 0) return <p>{t.benchNoMisses}</p>;
  return (
    <ul role="list" className="mt-2 flex flex-col gap-2">
      {misses.map((m) => (
        <li key={m.id}>
          {t.benchMiss({ id: m.id, ourTier: t.tierNames[m.ourTier], label: t.labelNames[m.label] })}
          {m.note ? <> <span lang="en">{m.note}</span></> : null}
        </li>
      ))}
    </ul>
  );
}

function Fresh({ t, fresh }: { t: MethodStrings; fresh: FreshResults }) {
  const { confirmed, likely } = fresh;
  return (
    <div className={CARD} data-testid="fresh-test">
      <h3 className="text-xl font-semibold">{t.freshHeading}</h3>
      <p>{t.freshIntro({ confirmedShown: confirmed.shown, likelyShown: likely.shown, date: fresh.date, confirmedTotal: fresh.confirmedTotal })}</p>
      <p className="font-semibold">
        {t.freshConfirmed({ ...confirmed, low: confirmed.rangeLow, high: confirmed.rangeHigh, strict: confirmed.strictPercent })}
      </p>
      <p>{t.freshLikely({ ...likely, low: likely.rangeLow, high: likely.rangeHigh })}</p>
      <p>{t.freshAgreement({ pairs: fresh.pairs, agreement: `${fresh.agreementPercent}%` })}</p>
      {fresh.cantTellNote ? <p lang="en">{fresh.cantTellNote}</p> : null}
      <p>{t.freshLimit}</p>
      <h4 className="mt-2 text-lg font-semibold">{t.freshMissesHeading}</h4>
      <MissList t={t} misses={fresh.misses} />
    </div>
  );
}

function Bench({ t, bench, fresh, streetFold }: { t: MethodStrings; bench: BenchResults | null; fresh: FreshResults | null; streetFold: StreetFoldResults | null }) {
  const accuracy = bench ? confirmedAccuracy(bench) : null;
  return (
    <Section id="bench" title={t.benchHeading}>
      <p>{t.benchIntro}</p>
      {fresh ? <Fresh t={t} fresh={fresh} /> : null}
      {streetFold ? (
        <p className={CARD} data-testid="street-fold">
          {t.streetFoldLine({
            date: streetFold.date, newConfirmed: streetFold.newConfirmed, checked: streetFold.checked, same: streetFold.same,
            different: streetFold.different, cantTell: streetFold.cantTell, reviewers: streetFold.reviewers,
            freshShown: streetFold.freshConfirmedShown, freshRight: streetFold.freshConfirmedRight, freshDifferent: streetFold.freshConfirmedDifferent,
          })}
        </p>
      ) : null}
      {bench === null || accuracy === null ? (
        fresh ? null : <p className="rounded-xl bg-[#FBEFD3] p-4 font-semibold text-[#6B4200]">{t.benchPending}</p>
      ) : (
        <div className={CARD} data-testid="first-test">
          {fresh ? <h3 className="text-xl font-semibold">{t.previousHeading}</h3> : null}
          <p className="font-semibold">
            {t.benchResult({ right: bench.confirmedRight, shown: bench.confirmedShown, accuracy, pairs: bench.pairs, date: bench.date, set: bench.set })}
          </p>
          {bench.context ? (
            <p>{t.benchContext({ agreement: `${bench.context.agreementPercent}%`, low: `${bench.context.rangeLow}%`, high: `${bench.context.rangeHigh}%`, beforeFix: bench.context.scoredBeforeFix, freshAbove: fresh !== null })}</p>
          ) : null}
          <h3 className="mt-4 text-xl font-semibold">{t.benchMissesHeading}</h3>
          <MissList t={t} misses={bench.misses} />
        </div>
      )}
    </Section>
  );
}

function List({ id, title, items }: { id: string; title: string; items: readonly string[] }) {
  return (
    <Section id={id} title={title}>
      <ul role="list" className="flex flex-col gap-3">
        {items.map((item) => <li key={item} className="rounded-xl bg-[#ECEAE4] p-4 text-[#1C2420]">{item}</li>)}
      </ul>
    </Section>
  );
}

function LawNote({ t }: { t: MethodStrings }) {
  const l = t.law;
  return (
    <Section id="law" title={l.heading}>
      {l.paragraphs.map((x) => <p key={x} className="max-w-prose">{x}</p>)}
      <ul role="list" className="flex flex-col gap-2">
        {l.links.map((k) => <li key={k.href}><a href={k.href} lang="en" className={LINK} rel="noopener noreferrer">{k.label}</a></li>)}
      </ul>
      <p className="max-w-prose">{l.why}</p>
      {l.whySlot.trim() ? <p className="max-w-prose rounded-xl bg-[#FBEFD3] p-4 text-[#6B4200]" data-testid="law-why-slot">{l.whySlot}</p> : null}
      <div className="max-w-prose rounded-2xl bg-[#ECEAE4] p-5" data-testid="law-expert">
        <h3 className="text-xl font-semibold">{l.expertHeading}</h3>
        <blockquote lang="en" className="mt-2 italic">{l.quote}</blockquote>
        <p className="mt-2 text-[15px]">{l.credit}</p>
        <p className="mt-2 text-[15px]">{l.disclaimer}</p>
        <p className="mt-2 text-[15px]">{l.changed}</p>
      </div>
    </Section>
  );
}

function CreditsList({ t, credits }: { t: MethodStrings; credits: Credits }) {
  return (
    <Section id="credits" title={t.creditsHeading}>
      <p>{t.creditsIntro}</p>
      <p className="rounded-xl bg-[#FBEFD3] p-4 text-[#6B4200]">{t.creditsNote}</p>
      {/* The credits file is written in English, so this block is marked as English for screen readers. */}
      <div className="flex flex-col gap-5">
        <div>
          <h3 className="text-xl font-semibold">{t.creditsBuilt}</h3>
          <p lang="en" className="mt-1">{credits.built}</p>
        </div>
        {credits.groups.map((g) => (
          <div key={g.title}>
            <h3 className="text-xl font-semibold">{t.groupTitles[g.title] ?? g.title}</h3>
            <ul role="list" lang="en" className="mt-2 flex flex-col gap-2">
              {g.items.map((it) => (
                <li key={it.name}>
                  <span className="font-semibold">{it.name}</span>
                  {it.use ? <> — {it.use}</> : null}
                  {it.license ? <span className="text-[#55605A]"> ({it.license})</span> : null}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}

export function MethodPage({
  t: textIn = METHOD_EN,
  lang = "en",
  bench,
  fresh = null,
  streetFold = null,
  credits,
  pipeline = null,
}: {
  t?: MethodStrings;
  lang?: string;
  bench: BenchResults | null;
  fresh?: FreshResults | null;
  streetFold?: StreetFoldResults | null;
  credits: Credits;
  pipeline?: PipelineStats | null;
}) {
  const t = withPipelineFacts(textIn, pipeline, lang === "es" ? "es" : "en");
  return (
    <div lang={lang} className="flex flex-col gap-10 font-sans text-[17px] leading-relaxed text-[#1C2420] xl:text-[19px]">
      <header className="flex flex-col gap-4">
        <a href={t.switchLink.href} lang={lang === "es" ? "en" : "es"} hrefLang={lang === "es" ? "en" : "es"} className={LINK}>{t.switchLink.label}</a>
        <h1 className="text-[30px] font-semibold leading-tight sm:text-4xl xl:text-5xl">{t.h1}</h1>
        <AwardLine lang={lang === "es" ? "es" : "en"} />
        <ShortVersion lang={lang === "es" ? "es" : "en"} />
        <p className="max-w-prose text-lg xl:text-xl">{t.intro}</p>
      </header>
      <Files t={t} />
      <Matching t={t} />
      <Pipeline lang={lang === "es" ? "es" : "en"} stats={pipeline} />
      <Tiers t={t} />
      <List id="not" title={t.notHeading} items={t.notItems} />
      <Bench t={t} bench={bench} fresh={fresh} streetFold={streetFold} />
      {fresh ? <EvidenceTable lang={lang === "es" ? "es" : "en"} /> : null}
      <List id="limits" title={t.limitsHeading} items={t.limits} />
      <LawNote t={t} />
      <CreditsList t={t} credits={credits} />
      <Link href={t.researchLink.href} className={LINK} data-testid="research-link">{t.researchLink.label}</Link>
      <Link href={t.claimLink.href} className={LINK}>{t.claimLink.label}</Link>
      {lang === "es" ? <p className="font-semibold" data-testid="safety-line-es">{t.safetyLine}</p> : null}
    </div>
  );
}
