// One line for a group page: what a paid finder could take from this group's Confirmed cash, and a link to /check.
// Give it Confirmed cash only (never Likely). Shows nothing when there is no cash.
import { maxFinderFee } from "@/lib/check/rules";
import { checkHref, packetHref } from "@/lib/check/params";
import { money, wordsFor, type Lang } from "@/lib/check/words";
import { CENTER_EN, CENTER_ES } from "@/lib/check/words-center";

export interface SavingsLineProps {
  /** The group's Confirmed cash, in dollars. */
  confirmedDollars: number;
  lang?: Lang;
  /** The group's id (EIN). When given, the link opens /check?org=<id> so the checker shows this group's own math. */
  orgId?: string | null;
  className?: string;
}

export function SavingsLine({ confirmedDollars, lang = "en", orgId = null, className = "" }: SavingsLineProps) {
  const cap = maxFinderFee(confirmedDollars);
  if (cap <= 0) return null;
  const w = wordsFor(lang);
  const href = checkHref(lang === "es" ? "/es/check" : "/check", confirmedDollars, orgId);
  return (
    <p lang={lang} data-testid="savings-line" className={`rounded-xl bg-green-tint p-4 text-green-ink ${className}`}>
      {w.savings(money(Math.round(cap * 100)))}{" "}
      <a href={href} className="inline-flex min-h-11 items-center rounded font-semibold underline decoration-2 underline-offset-4 hover:text-money-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus">
        {w.savingsLink}
      </a>
      {orgId ? (
        <>
          {" "}
          <a href={packetHref(lang, orgId)} data-testid="savings-kit-link" className="inline-flex min-h-11 items-center rounded font-semibold underline decoration-2 underline-offset-4 hover:text-money-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus">
            {(lang === "es" ? CENTER_ES : CENTER_EN).packetLink}
          </a>{" "}
          <a href={lang === "es" ? "/es/extension" : "/extension"} data-testid="savings-ext-link" className="inline-flex min-h-11 items-center rounded font-semibold underline decoration-2 underline-offset-4 hover:text-money-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus">
            {lang === "es" ? "Tener esto en ProPublica: Owed para Chrome" : "Get this on ProPublica: Owed for Chrome"}
          </a>
        </>
      ) : null}
    </p>
  );
}
