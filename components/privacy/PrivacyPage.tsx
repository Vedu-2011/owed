import { formatDate } from "@/lib/ui/money";
import { ISSUES_URL, PRIVACY_EN, PRIVACY_UPDATED, type PrivacyWords } from "./content";

const LINK = "inline-flex min-h-11 items-center self-start rounded font-semibold text-money underline underline-offset-4 hover:text-money-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus";
const H2 = "text-2xl font-semibold sm:text-3xl";

export function PrivacyPage({ t = PRIVACY_EN, lang = "en" }: { t?: PrivacyWords; lang?: "en" | "es" }) {
  return (
    <div lang={lang} className="mx-auto flex w-full max-w-3xl flex-col gap-10 text-[17px] leading-relaxed xl:max-w-4xl">
      <header className="flex flex-col gap-4">
        <h1 className="font-heading text-[30px] font-semibold leading-tight sm:text-4xl xl:text-5xl">{t.h1}</h1>
        <p className="max-w-prose text-lg">{t.intro}</p>
        <p className="text-quiet" data-testid="privacy-updated">{t.updated(formatDate(PRIVACY_UPDATED, lang))}</p>
      </header>

      {t.sections.map((s) => (
        <section key={s.id} aria-labelledby={`privacy-${s.id}`} className="flex flex-col gap-3">
          <h2 id={`privacy-${s.id}`} className={H2}>{s.heading}</h2>
          {s.lines.map((line) => <p key={line} className="max-w-prose">{line}</p>)}
        </section>
      ))}

      <section aria-labelledby="privacy-contact" className="flex flex-col gap-3">
        <h2 id="privacy-contact" className={H2}>{t.contactHeading}</h2>
        <p className="max-w-prose">{t.contact}</p>
        <a href={ISSUES_URL} className={LINK} data-testid="privacy-contact">{t.contactLink}</a>
      </section>
    </div>
  );
}
