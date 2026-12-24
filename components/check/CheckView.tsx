// "Is this offer fair?" — the whole page, server-rendered from the GET form (works without JavaScript).
import { checkOffer, FLAG_KEYS, type CheckResult, type Finding, type Severity } from "@/lib/check/rules";
import { SOURCES } from "@/lib/check/sources";
import { findingText, money, wordsFor, type CheckWords, type Lang } from "@/lib/check/words";
import { readCheckForm, type CheckForm, type SearchParams } from "@/lib/check/params";
import { orgCash, type OrgCash } from "@/lib/check/org";
import { SAMPLES, SAMPLE_AMOUNT_CENTS, sampleHref } from "@/lib/check/samples";
import { CENTER_EN, CENTER_ES, type CenterWords } from "@/lib/check/words-center";
import { replyKind } from "@/lib/check/reply";
import { LetterScanner } from "./LetterScanner";
import { ReplyWriter } from "./ReplyWriter";
import { CARD, FirstExample, FOCUS, LawBox, OrgCard, PacketLink, RuleTable, SamplePicker, WorkedExamples } from "./CheckParts";

const FIELD =
  `min-h-12 w-full rounded-xl bg-field px-4 text-lg text-ink shadow-[inset_0_1px_2px_rgb(28_36_32/.12)] placeholder:text-quiet ${FOCUS}`;
const LINK = `underline decoration-2 underline-offset-4 text-money hover:text-money-dark rounded ${FOCUS}`;
const centerFor = (lang: Lang): CenterWords => (lang === "es" ? CENTER_ES : CENTER_EN);

const TONE: Readonly<Record<Severity, string>> = {
  stop: "bg-rose-tint text-rose-ink",
  warn: "bg-amber-tint text-amber-ink",
  info: "bg-green-tint text-green-ink",
};
const VERDICT_TONE = { stop: TONE.stop, careful: TONE.warn, ok: TONE.info, unknown: "bg-gray-tint text-gray-ink" } as const;

function Form({ w, form, action, amount }: { w: CheckWords; form: CheckForm; action: string; amount?: string }) {
  return (
    <form method="get" action={`${action}#result`} className={`${CARD} flex flex-col gap-6`} data-testid="check-form">
      <input type="hidden" name="go" value="1" />
      {form.org ? <input type="hidden" name="org" value={form.org} /> : null}
      <div className="flex flex-col gap-2">
        <label htmlFor="amount" className="text-lg font-semibold">{w.amountLabel}</label>
        <p id="amount-hint" className="text-quiet">{w.amountHint}</p>
        <div className="flex items-center gap-2">
          <span aria-hidden className="text-xl font-semibold">$</span>
          <input id="amount" name="amount" inputMode="decimal" autoComplete="off" maxLength={20}
            defaultValue={amount ?? form.amount} aria-describedby="amount-hint" className={FIELD} />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="fee" className="text-lg font-semibold">{w.feeLabel}</label>
        <p id="fee-hint" className="text-quiet">{w.feeHint}</p>
        <input id="fee" name="fee" inputMode="decimal" autoComplete="off" maxLength={20}
          defaultValue={form.fee} aria-describedby="fee-hint" className={FIELD} />
        <fieldset className="mt-1 flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-4">
          <legend className="mb-1 font-medium sm:float-left sm:mb-0 sm:mr-2">{w.unitLabel}</legend>
          {(["pct", "usd"] as const).map((u) => (
            <label key={u} className="flex min-h-11 cursor-pointer items-center gap-2">
              <input type="radio" name="unit" value={u} defaultChecked={form.unit === u} className={`size-5 accent-money ${FOCUS}`} />
              {u === "pct" ? w.unitPct : w.unitUsd}
            </label>
          ))}
        </fieldset>
      </div>

      <fieldset className="flex flex-col gap-1">
        <legend className="text-lg font-semibold">{w.flagsLegend}</legend>
        <p className="mb-2 text-quiet">{w.flagsHint}</p>
        {FLAG_KEYS.map((k) => (
          <label key={k} className="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl px-2 py-2 hover:bg-paper">
            <input type="checkbox" name={k} value="1" defaultChecked={form.flags[k] === true}
              className={`mt-1 size-5 shrink-0 accent-money ${FOCUS}`} />
            <span>{w.flags[k]}</span>
          </label>
        ))}
      </fieldset>

      <button type="submit" className={`min-h-12 rounded-xl bg-money px-6 py-3 text-lg font-semibold text-white hover:bg-money-dark sm:self-start ${FOCUS}`}>
        {w.submit}
      </button>
    </form>
  );
}

function FindingItem({ f, w, lang }: { f: Finding; w: CheckWords; lang: Lang }) {
  return (
    <li data-testid="finding" data-severity={f.severity} data-id={f.id}>
      <p>{f.severity === "stop" ? null : <strong>{w.severity[f.severity]}: </strong>}{findingText(f, lang)}</p>
      {f.sources.length === 0 ? null : <ul role="list" className="mt-1 flex flex-col gap-1 text-[15px]">
        {f.sources.map((id) => (
          <li key={id}>
            {w.sourceWord}:{" "}
            <a href={SOURCES[id].url} className={LINK}>{SOURCES[id].name[lang]}</a>{" "}
            <span className="italic">“{SOURCES[id].quote}”</span>
          </li>
        ))}
      </ul>}
    </li>
  );
}

const isDoubted = (r: CheckResult) => r.findings.some((f) => f.id === "match_wrong" || f.id === "match_unsure");

function KeepRows({ r, w }: { r: CheckResult; w: CheckWords }) {
  if (!r.keep) return <p className="text-quiet" data-testid="keep-none">{isDoubted(r) ? w.keepDoubted : r.findings.some((f) => f.id === "amount_over_listed") ? w.keepOverListed : w.keepNoAmount}</p>;
  const rows: [string, number, string][] = [
    [w.keepYourself, r.keep.yourselfCents, "keep-yourself"],
    ...(r.keep.withFinderCents === null ? [] : [[w.keepWithFinder, r.keep.withFinderCents, "keep-finder"] as [string, number, string]]),
    [w.keepAtCap, r.keep.atCapCents, "keep-cap"],
  ];
  return (
    <dl className="flex flex-col gap-2">
      {rows.map(([label, cents, id], i) => (
        <div key={id} className={`flex flex-wrap items-baseline justify-between gap-x-4 rounded-xl p-3 ${i === 0 ? "bg-green-tint text-green-ink" : "bg-paper"}`}>
          <dt>{label}</dt>
          <dd className="text-xl font-semibold tabular-nums" data-testid={id}>{money(cents)}</dd>
        </div>
      ))}
    </dl>
  );
}

function keepSentence(r: CheckResult, c: CenterWords): string | null {
  if (!r.keep) return null;
  const finder = r.keep.withFinderCents;
  const lost = finder === null ? null : r.keep.yourselfCents - finder;
  return c.keepLine(money(r.keep.yourselfCents), finder === null ? null : money(finder), lost && lost > 0 ? money(lost) : null);
}

function Result({ r, w, lang, org, example }: { r: CheckResult; w: CheckWords; lang: Lang; org: string | null; example: boolean }) {
  const c = centerFor(lang);
  const keepLine = keepSentence(r, c);
  if (r.errors.length > 0) {
    return (
      <section id="result" tabIndex={-1} aria-labelledby="result-h" className={`${CARD} flex flex-col gap-3 ${FOCUS}`} data-testid="check-errors">
        <h2 id="result-h" className="text-2xl font-semibold">{w.errorsHeading}</h2>
        <ul role="list" className="flex flex-col gap-2">
          {r.errors.map((e) => <li key={e} className={`rounded-xl p-4 ${TONE.warn}`}>{w.errors[e]}</li>)}
        </ul>
      </section>
    );
  }
  return (
    <section id="result" tabIndex={-1} aria-labelledby="result-h" className={`flex flex-col gap-6 ${FOCUS}`} data-testid="check-result">
      <div className={`flex flex-col gap-3 rounded-2xl p-5 sm:p-6 print:hidden ${VERDICT_TONE[r.verdict]}`} data-testid="verdict-box">
        <h2 id="result-h" className="sr-only">{w.resultHeading}</h2>
        {example ? <p className="text-sm font-semibold uppercase tracking-wide" data-testid="example-badge">{w.exampleBadge}: {w.exampleNotYours}</p> : null}
        <p className="font-heading text-2xl leading-snug sm:text-3xl" data-testid="verdict" data-verdict={r.verdict}>
          {r.verdict === "stop" && r.findings.some((f) => f.id === "fee_over_cap") ? w.verdictCap : w.verdict[r.verdict]}
        </p>
        {keepLine ? <p className="text-xl font-semibold sm:text-2xl" data-testid="keep-line">{keepLine}</p> : null}
        <p className="text-lg">{w.verdictLead[r.verdict]}</p>
        {r.findings.length > 0 ? (
          <ul role="list" className="flex list-disc flex-col gap-3 pl-5 marker:text-current" data-testid="findings">
            {r.findings.map((f) => <FindingItem key={f.id} f={f} w={w} lang={lang} />)}
          </ul>
        ) : null}
        {r.verdict === "ok" ? <p className="text-[15px] font-semibold" data-testid="verdict-scope">{w.okScope}</p> : null}
        {r.verdict !== "unknown" ? (
          <details className="text-[15px]" data-testid="verdict-estate">
            <summary className={`min-h-11 cursor-pointer py-2 font-semibold underline decoration-2 underline-offset-4 ${FOCUS}`}>{w.exceptionLabel}</summary>
            <p className="mt-1" data-testid="verdict-caveat">{w.caveat}</p>
          </details>
        ) : null}
        {org ? <PacketLink c={c} lang={lang} org={org} /> : null}
      </div>
      <div className={`${CARD} flex flex-col gap-3 print:hidden`}>
        <h3 className="text-xl font-semibold">{w.keepHeading}</h3>
        <KeepRows r={r} w={w} />
      </div>
      <ReplyWriter kind={replyKind(r)} lang={lang} doubted={isDoubted(r)} />
    </section>
  );
}

/** The amount box: what was typed, else the group's Confirmed cash when ?org= is known. */
function prefillAmount(form: CheckForm, org: OrgCash | null): string | undefined {
  if (form.amount || !org || org.confirmedCents <= 0) return undefined;
  return (org.confirmedCents / 100).toFixed(2);
}

/** Reads the address bar and runs the check on the server, so the verdict is in the first HTML. */
async function FormAndResult({ searchParams, w, lang }: { searchParams: Promise<SearchParams>; w: CheckWords; lang: Lang }) {
  // With a filled offer the verdict comes first under the title; the intro and safety lines follow it (still on the page).
  const notes = <IntroNotes w={w} lang={lang} />;
  const form = readCheckForm(await searchParams);
  const org = orgCash(form.org);
  const known = org && org.confirmedCents > 0 ? form.org : null;
  const result = form.submitted ? checkOffer({ ...form.input, listedCents: known && org ? org.confirmedCents : null, doubt: org?.doubt }) : null;
  // A doubted group stays in the links, so its warning is still there after a sample or a scanned letter.
  const linkOrg = known ?? (org?.doubt ? form.org : null);
  const c = centerFor(lang);
  return (
    <>
      {result ? (
        <>
          <Result r={result} w={w} lang={lang} org={known} example={form.example} />
          {notes}
        </>
      ) : (
        <>
          {notes}
          <FirstExample lang={lang} amountCents={SAMPLE_AMOUNT_CENTS} fee={SAMPLES[1].fee}
            href={sampleHref(w.checkHref, SAMPLES[1], SAMPLE_AMOUNT_CENTS, null)} />
        </>
      )}
      <div className="flex flex-col gap-8 print:hidden">
        {form.org && !(result && org?.doubt && result.errors.length === 0) ? <OrgCard c={c} lang={lang} orgId={form.org} org={org} showPacket={!result} /> : null}
        <LetterScanner lang={lang} base={w.checkHref} org={linkOrg} />
        <SamplePicker c={c} base={w.checkHref} amountCents={known && org ? org.confirmedCents : SAMPLE_AMOUNT_CENTS} org={linkOrg} />
        <Form w={w} form={form} action={w.checkHref} amount={prefillAmount(form, org)} />
      </div>
    </>
  );
}

function IntroNotes({ w, lang }: { w: CheckWords; lang: Lang }) {
  return (
    <div className="flex flex-col gap-3 print:hidden" data-testid="check-intro">
      <p className="max-w-prose text-lg xl:text-xl">{w.intro}</p>
      {lang === "en" ? <p className="font-semibold" data-testid="check-safety">{w.safety}</p> : null}
      <p className="font-semibold" data-testid="check-finder-note">{w.finderNote}</p>
      <p className="text-quiet" data-testid="check-learning-top">{w.notAdvice}</p>
    </div>
  );
}

export function CheckView({ searchParams, lang }: { searchParams: Promise<SearchParams>; lang: Lang }) {
  const w = wordsFor(lang);
  return (
    <div lang={lang} className="mx-auto flex w-full max-w-3xl flex-col gap-8 py-4 text-[17px] leading-relaxed xl:text-[19px]">
      <header className="flex flex-col gap-3 print:hidden">
        <h1 className="font-heading text-[32px] leading-tight sm:text-5xl">{w.h1}</h1>
      </header>

      <FormAndResult searchParams={searchParams} w={w} lang={lang} />

      <div className="flex flex-col gap-8 print:hidden">
        <LawBox c={centerFor(lang)} />
        <WorkedExamples c={centerFor(lang)} />
        <RuleTable lang={lang} />
      </div>

      <section aria-labelledby="free-h" className={`${CARD} flex flex-col gap-3 bg-green-tint print:hidden`}>
        <h2 id="free-h" className="text-2xl font-semibold text-green-ink">{w.freeHeading}</h2>
        <p>{w.freeBody}</p>
        <a href={w.claimHref} data-testid="claim-link"
          className={`flex min-h-12 items-center justify-center rounded-xl bg-money px-6 py-3 text-lg font-semibold text-white hover:bg-money-dark sm:self-start ${FOCUS}`}>
          {w.freeButton}
        </a>
      </section>

      <section aria-labelledby="how-h" className="flex flex-col gap-2 print:hidden">
        <h2 id="how-h" className="text-xl font-semibold">{w.howHeading}</h2>
        <p className="text-quiet">{w.howBody}</p>
        <p className="font-semibold" data-testid="not-advice">{w.notAdvice}</p>
      </section>
    </div>
  );
}
