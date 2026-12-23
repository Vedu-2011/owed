import { papersQuote } from "@/lib/check/kit";
import { CLAIM_EN, type ClaimStrings } from "./content";
import { PrintButton } from "./PrintButton";

// Colors follow docs/design/PLAN.md. They are written here as hex values until the lead adds the shared tokens.
const CARD =
  "rounded-2xl bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgb(28_36_32/0.06),0_4px_16px_rgb(28_36_32/0.06)] print:p-2 print:shadow-none";
/** An empty box to tick, only on paper. */
const TICK = <span aria-hidden className="hidden pr-2 print:inline">☐</span>;
const FOCUS =
  "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#B45309]";

function MainLink({ t }: { t: ClaimStrings }) {
  return (
    <a
      href={t.claimitHome.href}
      className={`flex min-h-12 w-full items-center justify-center rounded-xl bg-[#0E5A3A] px-6 py-3 text-center text-lg font-semibold text-white hover:bg-[#0B4A30] sm:w-auto sm:self-start ${FOCUS}`}
    >
      <span>
        {t.claimitHome.label}
        <span className="hidden print:inline"> ({t.claimitHome.href.replace(/^https:\/\/|\/$/g, "")})</span>
      </span>
    </a>
  );
}

function Steps({ t }: { t: ClaimStrings }) {
  return (
    <ol role="list" className="flex flex-col gap-4" aria-label={t.stepsLabel}>
      {t.steps.map((step, i) => (
        <li key={step.title} className={`${CARD} flex gap-4`}>
          <span
            aria-hidden
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#DDEFE4] text-xl font-bold text-[#0B4A30]"
          >
            {i + 1}
          </span>
          <div>
            <h3 className="text-xl font-semibold">
              {TICK}
              <span className="sr-only">{t.stepWord} {i + 1}: </span>
              {step.title}
            </h3>
            <ul role="list" className="mt-2 flex flex-col gap-1.5">
              {step.body.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        </li>
      ))}
    </ol>
  );
}

function Needs({ t }: { t: ClaimStrings }) {
  return (
    <section aria-labelledby="needs" className="flex flex-col gap-4">
      <h2 id="needs" className="text-2xl font-semibold sm:text-3xl">
        {t.needsHeading}
      </h2>
      <div className={CARD}>
        <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-[#0E5A3A] print:list-none print:pl-0">
          {t.needs.map((item) => (
            <li key={item}>{TICK}{item}</li>
          ))}
        </ul>
        <p className="mt-4 rounded-xl bg-[#FBEFD3] p-4 text-[#6B4200]">{t.needsNote} <q lang="en" className="font-semibold">{papersQuote()}</q></p>
      </div>
    </section>
  );
}

function GoodToKnow({ t }: { t: ClaimStrings }) {
  return (
    <section aria-labelledby="good-to-know" className="flex flex-col gap-4">
      <h2 id="good-to-know" className="text-2xl font-semibold sm:text-3xl">
        {t.goodHeading}
      </h2>
      <ul role="list" className="flex flex-col gap-3">
        {t.good.map((item) => (
          <li key={item} className="rounded-xl bg-[#ECEAE4] p-4 text-[#1C2420]">
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Sources({ t }: { t: ClaimStrings }) {
  return (
    <section aria-labelledby="sources" className="flex flex-col gap-3">
      <h2 id="sources" className="text-xl font-semibold">
        {t.sourcesHeading}
      </h2>
      <p className="text-[#55605A]">
        {t.sourcesIntro}
      </p>
      <ul role="list" className="flex flex-col gap-2">
        {t.sources.map((s) => (
          <li key={s.href}>
            <a
              href={s.href}
              className={`inline-flex min-h-11 items-center rounded underline decoration-2 underline-offset-4 text-[#0E5A3A] hover:text-[#0B4A30] ${FOCUS}`}
            >
              {s.label}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ClaimGuide({ t = CLAIM_EN, lang = "en" }: { t?: ClaimStrings; lang?: string }) {
  return (
    <div lang={lang} className="min-h-full flex-1 bg-[#FBF8F2] font-sans text-[#1C2420]">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-10 px-4 py-10 text-[17px] leading-relaxed sm:px-8 sm:py-14 xl:max-w-4xl xl:text-[19px]">
        <header className="flex flex-col gap-4">
          <h1 className="text-[30px] font-semibold leading-tight sm:text-4xl xl:text-5xl">
            {t.h1}
          </h1>
          <p className="max-w-prose text-lg xl:text-xl">{t.intro}</p>
          <MainLink t={t} />
          <PrintButton label={t.printLabel} hint={t.printHint} />
        </header>

        <section aria-labelledby="steps" className="flex flex-col gap-4">
          <h2 id="steps" className="text-2xl font-semibold sm:text-3xl">
            {t.stepsHeading}
          </h2>
          <Steps t={t} />
        </section>

        <Needs t={t} />
        <GoodToKnow t={t} />

        <MainLink t={t} />

        <Sources t={t} />
        {lang === "es" ? (
          <p className="font-semibold" data-testid="safety-line-es">
            Owed no es el Estado. Reclamar es gratis en el sitio del Contralor del Estado. Nunca le pague a nadie para reclamar.
          </p>
        ) : null}
      </div>
    </div>
  );
}
