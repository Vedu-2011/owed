"use client";
// Money check-up: radio questions, a to-do list that updates as you answer. Nothing is stored or sent.
import { useState } from "react";
import { ANSWERS, buildTips, checkupWordsFor, QUESTION_IDS, questionAsk, type Answer, type QuestionId } from "@/lib/checkup/content";
import type { CheckupFacts } from "@/lib/checkup/facts";
import { SOURCES } from "@/lib/check/sources";
import type { Lang } from "@/lib/check/words";

const FOCUS = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus";
const CARD = "rounded-2xl bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgb(28_36_32/0.06),0_4px_16px_rgb(28_36_32/0.06)]";
const LINK = `underline decoration-2 underline-offset-4 text-money hover:text-money-dark rounded ${FOCUS}`;
const BTN = `flex min-h-12 items-center justify-center rounded-xl px-5 py-2 font-semibold ${FOCUS}`;
const STATE_SEARCH_URL = "https://claimit.ca.gov/";

export function CheckupView({ lang, facts }: { lang: Lang; facts: CheckupFacts | null }) {
  const w = checkupWordsFor(lang);
  const [answers, setAnswers] = useState<Partial<Record<QuestionId, Answer>>>({});
  const total = QUESTION_IDS.length;
  const done = QUESTION_IDS.filter((id) => answers[id]).length;
  const tips = buildTips(answers, facts, lang);
  const prefix = lang === "es" ? "/es" : "";

  const pick = (id: QuestionId, a: Answer) => setAnswers((prev) => ({ ...prev, [id]: a }));

  return (
    <div lang={lang} className="mx-auto flex w-full max-w-3xl flex-col gap-8 py-4 text-[17px] leading-relaxed xl:text-[19px]">
      <header className="flex flex-col gap-3 print:hidden">
        <h1 className="font-heading text-[32px] leading-tight sm:text-5xl">{w.heading}</h1>
        <p className="max-w-prose text-lg xl:text-xl">{w.intro}</p>
        <p className="font-semibold" data-testid="checkup-safety">{w.safety}</p>
        <p className="text-quiet" data-testid="checkup-privacy">{w.privacy}</p>
      </header>

      <form className="flex flex-col gap-4 print:hidden" data-testid="checkup-form" onSubmit={(e) => e.preventDefault()}>
        {QUESTION_IDS.map((id, i) => (
          <fieldset key={id} className={`${CARD} flex flex-col gap-3`} data-testid={`q-${id}`}>
            <legend className="float-left w-full text-lg font-semibold">
              <span className="text-quiet">{w.groupLabel} {i + 1}/{total}. </span>{questionAsk(id, lang)}
            </legend>
            <div className="flex flex-wrap gap-2">
              {ANSWERS.map((a) => (
                <label key={a} className={`flex min-h-12 min-w-24 cursor-pointer items-center gap-2 rounded-xl px-4 ${answers[id] === a ? "bg-green-tint text-green-ink" : "bg-paper"}`}>
                  <input type="radio" name={id} value={a} checked={answers[id] === a} onChange={() => pick(id, a)}
                    className={`size-5 accent-money ${FOCUS}`} data-testid={`q-${id}-${a}`} />
                  {w.answers[a]}
                </label>
              ))}
            </div>
          </fieldset>
        ))}
        <p className="text-quiet" role="status" data-testid="checkup-progress">{w.progress(done, total)}</p>
      </form>

      <section aria-labelledby="result-h" className={`${CARD} flex flex-col gap-4`} data-testid="checkup-result">
        <h2 id="result-h" className="text-2xl font-semibold">
          <span className="hidden print:inline">{w.printTitle}</span>
          <span className="print:hidden">{w.resultHeading}</span>
        </h2>
        {done < total && tips.length === 0 ? (
          <p className="text-quiet print:hidden" data-testid="checkup-waiting">{w.waiting}</p>
        ) : null}
        {done === total && tips.length === 0 ? (
          <p className="rounded-xl bg-green-tint p-4 text-green-ink" data-testid="checkup-allgood">{w.allGood}</p>
        ) : null}
        {tips.length > 0 ? (
          <>
            <p className="font-semibold" data-testid="checkup-summary" role="status">{w.summary(tips.length, total)}</p>
            <ol className="flex flex-col gap-4" data-testid="checkup-tips">
              {tips.map((t) => {
                const src = t.source ? SOURCES[t.source] : null;
                return (
                  <li key={t.id} className="flex flex-col gap-1 rounded-xl bg-paper p-4 print:bg-white print:p-0" data-testid={`tip-${t.id}`}>
                    <p className="text-lg font-semibold">{t.todo}</p>
                    <p>{t.why}</p>
                    {t.dataLine ? <p className="text-quiet" data-testid={`tip-${t.id}-data`}>{t.dataLine}</p> : null}
                    {src ? (
                      <p className="text-quiet" data-testid={`tip-${t.id}-source`}>
                        {w.sourceLabel}: <a href={src.url} className={LINK}>{src.name[lang]}</a>. &ldquo;{src.quote}&rdquo;
                      </p>
                    ) : null}
                  </li>
                );
              })}
            </ol>
            <p className="text-quiet print:hidden">{w.unsureNote}</p>
          </>
        ) : null}
        <p className="font-semibold hidden print:block">{w.safety}</p>
        <p className="text-quiet hidden print:block">{w.learning}</p>
        <div className="flex flex-wrap gap-2 print:hidden">
          <button type="button" onClick={() => window.print()} data-testid="checkup-print" disabled={tips.length === 0}
            className={`${BTN} bg-money text-white hover:bg-money-dark disabled:cursor-not-allowed disabled:opacity-50`}>
            {w.print}
          </button>
          <button type="button" onClick={() => setAnswers({})} data-testid="checkup-clear" className={`${BTN} bg-green-tint text-green-ink hover:bg-paper`}>
            {w.clear}
          </button>
        </div>
      </section>

      <nav aria-labelledby="next-h" className="flex flex-col gap-3 print:hidden" data-testid="checkup-next">
        <h2 id="next-h" className="text-xl font-semibold">{w.nextHeading}</h2>
        <div className="flex flex-col gap-2 sm:flex-row">
          <a href={prefix || "/"} data-testid="checkup-link-search" className={`${BTN} bg-money text-white hover:bg-money-dark`}>{w.searchHere}</a>
          <a href={STATE_SEARCH_URL} data-testid="checkup-link-state" className={`${BTN} bg-green-tint text-green-ink hover:bg-paper`}>{w.searchState}</a>
          <a href={`${prefix}/check`} data-testid="checkup-link-check" className={`${BTN} bg-green-tint text-green-ink hover:bg-paper`}>{w.checkOffer}</a>
        </div>
        <p className="text-quiet">{w.learning}</p>
      </nav>
    </div>
  );
}
