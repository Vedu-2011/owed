import Link from "next/link";
import { Suspense } from "react";
import { LangBar } from "@/components/home/LangBar";
import { SampleNote } from "@/components/sample-note";
import { DATA_SOURCE, readAllOrgs, readIndex } from "@/lib/ui/data";
import { formatDate, formatDollars, homeFacts } from "@/lib/ui/money";
import { searchOrgs } from "@/lib/ui/search";
import { UI_STRINGS, type Lang, type UiStrings } from "@/lib/ui/strings";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export function HomeView({ searchParams, lang }: { searchParams: SearchParams; lang: Lang }) {
  const t = UI_STRINGS[lang];
  const index = readIndex();
  const facts = homeFacts(readAllOrgs());
  const { dollars, orgCount } = facts.headline;
  const groups = (n: number) => (lang === "es" ? `${n.toLocaleString("en-US")} ${n === 1 ? "grupo" : "grupos"}` : `${n.toLocaleString("en-US")} ${n === 1 ? "group" : "groups"}`);
  const fileDate = formatDate(index.fileDate, lang);

  return (
    <div lang={lang} className="space-y-10">
      <LangBar lang={lang} path={t.home} />
      <section className="space-y-4">
        <SampleNote lang={lang} />
        <h1 className="text-3xl leading-tight tracking-tight sm:text-5xl xl:text-6xl" data-testid="headline">
          <span className="text-money tabular-nums">{formatDollars(dollars)}</span>
          {t.headlineRest(orgCount.toLocaleString("en-US"))}
        </h1>
        <p className="text-lg text-quiet max-w-prose">
          {DATA_SOURCE === "sample" ? t.practiceFileBefore : t.liveBefore} <span className="font-semibold">{fileDate}</span>.
        </p>
        <div className="space-y-1 text-lg max-w-prose" data-testid="headline-lines">
          <p>{t.headlineWords}</p>
          {facts.biggest && (
            <p data-testid="biggest-line">{t.biggestLine(formatDollars(facts.biggest.dollars), facts.biggest.percent.toLocaleString("en-US"))}</p>
          )}
          {facts.likely.dollars > 0 && (
            <p className="text-quiet" data-testid="likely-line">{t.likelyLine(formatDollars(facts.likely.dollars), groups(facts.likely.orgCount))}</p>
          )}
          {facts.cantTell.dollars > 0 && (
            <p className="text-quiet" data-testid="cant-tell-line">{t.cantTellLine(formatDollars(facts.cantTell.dollars), groups(facts.cantTell.orgCount))}</p>
          )}
        </div>
      </section>

      <section aria-labelledby="search-title" className="space-y-4 rounded-2xl bg-white p-5 shadow-[0_1px_2px_rgb(28_36_32/.06),0_4px_16px_rgb(28_36_32/.06)] sm:p-6">
        <h2 id="search-title" className="text-2xl font-bold">{t.searchTitle}</h2>
        <form action={t.home} method="get" role="search" className="flex flex-col gap-3 sm:flex-row">
          <label htmlFor="q" className="sr-only">{t.searchLabel}</label>
          <Suspense fallback={<SearchInput defaultValue="" placeholder={t.searchPlaceholder} />}>
            {searchParams.then((sp) => <SearchInput defaultValue={firstString(sp.q)} placeholder={t.searchPlaceholder} />)}
          </Suspense>
          <button type="submit" className="min-h-12 rounded-xl bg-money px-6 text-lg font-semibold text-white hover:bg-money-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus">
            {t.searchButton}
          </button>
        </form>
        <Suspense fallback={null}>
          {searchParams.then((sp) => <Results query={firstString(sp.q)} t={t} />)}
        </Suspense>
      </section>
    </div>
  );
}

function firstString(v: string | string[] | undefined): string {
  return (Array.isArray(v) ? v[0] : v ?? "").slice(0, 100);
}

function SearchInput({ defaultValue, placeholder }: { defaultValue: string; placeholder: string }) {
  return (
    <input
      id="q" name="q" type="search" defaultValue={defaultValue} autoComplete="off" placeholder={placeholder}
      className="min-h-12 flex-1 rounded-xl bg-field px-4 text-lg placeholder:text-quiet focus-visible:outline-3 focus-visible:outline-focus"
    />
  );
}

function Results({ query, t }: { query: string; t: UiStrings }) {
  if (!query.trim()) return null;
  const found = searchOrgs(readIndex().orgs, query);
  return (
    <div aria-live="polite" className="space-y-3">
      <p className="text-base text-quiet">{found.length === 0 ? t.none(query) : t.found(found.length, query)}</p>
      <ul className="space-y-2">
        {found.map((o) => (
          <li key={o.ein}>
            <Link href={`${t.orgBase}/${o.ein}`} className="block rounded-xl bg-field px-4 py-3 hover:bg-green-tint focus-visible:outline-3 focus-visible:outline-focus">
              <span className="block text-lg font-semibold" lang="en">{o.name}</span>
              <span className="block text-quiet" lang="en">{o.city}{o.county ? `, ${o.county}` : ""}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
