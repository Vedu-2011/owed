import { UI_STRINGS, type Lang } from "@/lib/ui/strings";

/** Language switch + (on Spanish pages) the safety line in Spanish. The footer keeps the English line. */
export function LangBar({ lang, path }: { lang: Lang; path: string }) {
  const t = UI_STRINGS[lang];
  const other = lang === "es" ? "en" : "es";
  return (
    <div className="space-y-3">
      <a
        href={t.switchLink.href(path)} lang={other} hrefLang={other}
        className="inline-block rounded text-money underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-focus"
      >
        {t.switchLink.label}
      </a>
      {lang === "es" ? <p className="font-semibold" data-testid="safety-line-es">{t.safetyLine}</p> : null}
    </div>
  );
}
