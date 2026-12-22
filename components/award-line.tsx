// One small line that says Owed won an award at BUILD 4 ALL. The words are fixed by the planner (Dec 20, 2026).
import type { Lang } from "@/lib/ui/strings";

export const AWARD_URL = "https://devpost.com/software/owed-j7934s";
export const AWARD_TEXT: Record<Lang, string> = {
  en: "Winner: Best Education & Social Impact, BUILD 4 ALL (December 2026)",
  es: "Ganador: Mejor Impacto Educativo y Social, BUILD 4 ALL (diciembre de 2026)",
};

type Tone = "onGreen" | "onPaper";
const TONE: Record<Tone, string> = {
  onGreen: "text-paper focus-visible:outline-paper",
  onPaper: "text-money focus-visible:outline-focus",
};

/** `onGreen` sits on the dark green home hero; `onPaper` sits on the normal page background. */
export function AwardLine({ lang = "en", tone = "onPaper", className = "" }: { lang?: Lang; tone?: Tone; className?: string }) {
  return (
    <p className={`text-base font-semibold ${className}`} data-testid="award-line">
      <a
        href={AWARD_URL}
        lang={lang}
        className={`inline-flex min-h-11 items-center gap-2 underline underline-offset-4 hover:no-underline focus-visible:outline-3 focus-visible:outline-offset-2 ${TONE[tone]}`}
      >
        <span aria-hidden="true">★</span>
        {AWARD_TEXT[lang]}
      </a>
    </p>
  );
}
