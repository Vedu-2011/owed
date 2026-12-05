import {
  CHECKED_ON,
  CLAIMIT_HOME,
  GOOD_TO_KNOW,
  INTRO,
  NEEDS,
  NEEDS_NOTE,
  SAFETY_LINE,
  SOURCES,
  STEPS,
} from "./content";

// Colors follow docs/design/PLAN.md. They are written here as hex values until the lead adds the shared tokens.
const CARD =
  "rounded-2xl bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgb(28_36_32/0.06),0_4px_16px_rgb(28_36_32/0.06)]";
const FOCUS =
  "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#B45309]";

function MainLink() {
  return (
    <a
      href={CLAIMIT_HOME.href}
      className={`flex min-h-12 w-full items-center justify-center rounded-xl bg-[#0E5A3A] px-6 py-3 text-center text-lg font-semibold text-white hover:bg-[#0B4A30] sm:w-auto sm:self-start ${FOCUS}`}
    >
      {CLAIMIT_HOME.label}
    </a>
  );
}

function SafetyPanel() {
  return (
    <p
      data-testid="safety-line"
      className="rounded-2xl bg-[#FBE4E1] p-5 text-lg font-semibold text-[#7A1F1F]"
    >
      {SAFETY_LINE}
    </p>
  );
}

function Steps() {
  return (
    <ol role="list" className="flex flex-col gap-4" aria-label="Three steps">
      {STEPS.map((step, i) => (
        <li key={step.title} className={`${CARD} flex gap-4`}>
          <span
            aria-hidden
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#DDEFE4] text-xl font-bold text-[#0B4A30]"
          >
            {i + 1}
          </span>
          <div>
            <h3 className="text-xl font-semibold">
              <span className="sr-only">Step {i + 1}: </span>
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

function Needs() {
  return (
    <section aria-labelledby="needs" className="flex flex-col gap-4">
      <h2 id="needs" className="text-2xl font-semibold sm:text-3xl">
        What you&apos;ll need
      </h2>
      <div className={CARD}>
        <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-[#0E5A3A]">
          {NEEDS.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p className="mt-4 rounded-xl bg-[#FBEFD3] p-4 text-[#6B4200]">{NEEDS_NOTE}</p>
      </div>
    </section>
  );
}

function GoodToKnow() {
  return (
    <section aria-labelledby="good-to-know" className="flex flex-col gap-4">
      <h2 id="good-to-know" className="text-2xl font-semibold sm:text-3xl">
        Good to know
      </h2>
      <ul role="list" className="flex flex-col gap-3">
        {GOOD_TO_KNOW.map((item) => (
          <li key={item} className="rounded-xl bg-[#ECEAE4] p-4 text-[#1C2420]">
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Sources() {
  return (
    <section aria-labelledby="sources" className="flex flex-col gap-3">
      <h2 id="sources" className="text-xl font-semibold">
        Where this comes from
      </h2>
      <p className="text-[#55605A]">
        We read these State pages on {CHECKED_ON}. If the State&apos;s site says something different, follow the
        State.
      </p>
      <ul role="list" className="flex flex-col gap-2">
        {SOURCES.map((s) => (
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

export function ClaimGuide() {
  return (
    <div className="min-h-full flex-1 bg-[#FBF8F2] font-sans text-[#1C2420]">
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-10 px-4 py-10 text-[17px] leading-relaxed sm:px-8 sm:py-14 xl:max-w-4xl xl:text-[19px]">
        <header className="flex flex-col gap-4">
          <h1 className="text-[30px] font-semibold leading-tight sm:text-4xl xl:text-5xl">
            How to get your group&apos;s money back
          </h1>
          <p className="max-w-prose text-lg xl:text-xl">{INTRO}</p>
          <MainLink />
        </header>

        <section aria-labelledby="steps" className="flex flex-col gap-4">
          <h2 id="steps" className="text-2xl font-semibold sm:text-3xl">
            Three steps
          </h2>
          <Steps />
        </section>

        <Needs />
        <GoodToKnow />

        <div className="flex flex-col gap-4">
          <MainLink />
          <SafetyPanel />
        </div>

        <Sources />
      </main>
    </div>
  );
}
