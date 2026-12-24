"use client";
// "Paste the letter or email you got": reads it with plain rules, in this browser only. No fetch, no storage, no AI.
import { useId, useMemo, useState } from "react";
import { answerScan, MAX_LETTER, scanHref, scanLetter, segments, type HitKind } from "@/lib/check/letter";
import { letterWordsFor } from "@/lib/check/letter-words";
import type { FlagKey } from "@/lib/check/rules";
import type { Lang } from "@/lib/check/words";

const FOCUS = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus";
const CARD = "rounded-2xl bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgb(28_36_32/0.06),0_4px_16px_rgb(28_36_32/0.06)]";
const FIELD = `min-h-40 w-full rounded-xl bg-field p-4 text-base text-ink shadow-[inset_0_1px_2px_rgb(28_36_32/.12)] placeholder:text-quiet ${FOCUS}`;
const BTN_SOFT = `min-h-12 rounded-xl bg-green-tint px-5 py-2 font-semibold text-green-ink hover:bg-paper ${FOCUS}`;

const MARK: Readonly<Record<"money" | "scam", string>> = {
  money: "bg-green-tint text-green-ink",
  scam: "bg-rose-tint text-rose-ink",
};
const markTone = (k: HitKind): string => (k === "feePct" || k === "feeUsd" || k === "amount" ? MARK.money : MARK.scam);

const ASKED = "bg-amber-tint text-amber-ink";

export function LetterScanner({ lang, base, org }: { lang: Lang; base: string; org: string | null }) {
  const w = letterWordsFor(lang);
  const id = useId();
  const [draft, setDraft] = useState("");
  const [letter, setLetter] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Readonly<Partial<Record<FlagKey, boolean>>>>({});
  const scan = useMemo(() => (letter === null ? null : scanLetter(letter)), [letter]);
  const ready = scan ? answerScan(scan, answers) : null;
  /** I am not sure about this sign yet, so it gets a question below, not a warning. */
  const asked = (kind: HitKind) => scan !== null && scan.unsure.some((k) => k === kind);
  const read = (text: string | null) => { setLetter(text); setAnswers({}); };

  return (
    <section aria-labelledby={`${id}-h`} className={`${CARD} flex flex-col gap-4`} data-testid="letter-scanner">
      <h2 id={`${id}-h`} className="text-2xl font-semibold">{w.heading}</h2>
      <p>{w.intro}</p>
      <p className="font-semibold" data-testid="letter-privacy">{w.privacy}</p>

      <div className="flex flex-col gap-2">
        <span className="font-medium">{w.samplesLabel}</span>
        <div className="flex flex-wrap gap-2">
          {w.samples.map((s) => (
            <button key={s.id} type="button" data-testid={`letter-sample-${s.id}`} className={BTN_SOFT}
              onClick={() => { setDraft(s.text); read(s.text); }}>
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); read(draft); }}>
        <label htmlFor={`${id}-t`} className="text-lg font-semibold">{w.label}</label>
        <textarea id={`${id}-t`} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={w.placeholder}
          autoComplete="off" spellCheck={false} className={FIELD} data-testid="letter-input" />
        <div className="flex flex-wrap gap-2">
          <button type="submit" data-testid="letter-scan"
            className={`min-h-12 rounded-xl bg-money px-6 py-3 text-lg font-semibold text-white hover:bg-money-dark ${FOCUS}`}>
            {w.scan}
          </button>
          <button type="button" className={BTN_SOFT} onClick={() => { setDraft(""); read(null); }}>{w.clear}</button>
        </div>
      </form>

      {/* Always on the page, so screen readers hear the short result and not the whole letter. */}
      <p role="status" className="sr-only" data-testid="letter-status">{scan ? w.announce(scan.hits.length, scan.unsure.length) : ""}</p>
      {scan && letter !== null ? (
        <div className="flex flex-col gap-4" data-testid="letter-result">
          <h3 className="text-xl font-semibold">{w.foundHeading}</h3>
          {letter.length > MAX_LETTER ? <p className="text-quiet">{w.tooLong}</p> : null}
          {scan.unread ? <p className="font-semibold" data-testid="letter-unread">{w.unread}</p> : null}
          {scan.hits.length === 0 ? (scan.unsure.length === 0 ? <p data-testid="letter-nothing">{w.nothing}</p> : null) : (
            <>
              <p className="whitespace-pre-wrap break-words rounded-xl bg-paper p-4 leading-8" data-testid="letter-marked">
                {segments(letter, scan.hits).map((s, i) =>
                  s.hit ? <mark key={i} data-kind={s.hit.kind} className={`rounded px-1 font-semibold ${asked(s.hit.kind) ? ASKED : markTone(s.hit.kind)}`}>{s.text}</mark>
                        : <span key={i}>{s.text}</span>)}
              </p>
              <ul role="list" className="flex flex-col gap-2">
                {scan.hits.filter((h) => !asked(h.kind)).map((h, i) => (
                  <li key={`${h.start}-${i}`} data-testid="letter-hit" data-kind={h.kind} className={`rounded-xl p-3 ${markTone(h.kind)}`}>
                    <strong>“{h.text}”</strong> — {w.why[h.kind]}
                  </li>
                ))}
              </ul>
              <p className="text-quiet" data-testid="letter-found">
                {scan.amount ? w.amountFound(scan.amount) : null}{scan.amount && scan.fee ? " · " : null}
                {scan.fee ? w.feeFound(scan.fee, scan.unit === "usd") : null}
              </p>
            </>
          )}
          {scan.unsure.length > 0 ? (
            <div className="flex flex-col gap-4 rounded-xl bg-amber-tint p-4 text-amber-ink" data-testid="letter-ask">
              <h4 className="text-lg font-semibold">{w.askHeading}</h4>
              <p>{w.askWhy}</p>
              {scan.unsure.map((k) => (
                <fieldset key={k} className="flex flex-col gap-1" data-testid={`letter-ask-${k}`}>
                  <legend>{w.ask[k]}</legend>
                  {([[true, w.askYes], [false, w.askNo]] as const).map(([value, label]) => (
                    <label key={String(value)} className="flex min-h-11 cursor-pointer items-center gap-2 font-semibold">
                      <input type="radio" name={`${id}-${k}`} checked={answers[k] === value} className={`size-5 accent-money ${FOCUS}`}
                        onChange={() => setAnswers({ ...answers, [k]: value })} />
                      {label}
                    </label>
                  ))}
                </fieldset>
              ))}
              {ready ? null : <p data-testid="letter-ask-wait">{w.askWait}</p>}
            </div>
          ) : null}
          {ready?.flags.length === 0 ? <p data-testid="letter-not-safe">{w.notSafe}</p> : null}
          {ready ? <a href={scanHref(base, ready, org)} data-testid="letter-use"
            className={`flex min-h-12 items-center justify-center rounded-xl bg-money px-6 py-3 text-center text-lg font-semibold text-white hover:bg-money-dark sm:self-start ${FOCUS}`}>
            {w.useLink}
          </a> : null}
          {ready ? <p className="text-[15px] text-quiet">{w.useHint}</p> : null}
        </div>
      ) : null}
    </section>
  );
}
