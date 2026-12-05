import Link from "next/link";
import { Suspense } from "react";
import { SampleNote } from "@/components/sample-note";
import { DATA_SOURCE, readAllOrgs, readIndex } from "@/lib/ui/data";
import { formatDate, formatDollars, headline } from "@/lib/ui/money";
import { searchOrgs } from "@/lib/ui/search";

export default function Home({ searchParams }: PageProps<"/">) {
  const index = readIndex();
  const { dollars, orgCount } = headline(readAllOrgs());

  return (
    <div className="space-y-10">
      <section className="space-y-4">
        <SampleNote />
        <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl" data-testid="headline">
          <span className="text-emerald-800">{formatDollars(dollars)}</span> found for {orgCount.toLocaleString("en-US")}{" "}
          charities and PTAs
        </h1>
        {DATA_SOURCE === "sample" ? (
          <p className="text-lg text-stone-700">
            Practice numbers from made-up groups, so we can test the site. Practice file dated{" "}
            <span className="font-semibold">{formatDate(index.fileDate)}</span>.
          </p>
        ) : (
          <p className="text-lg text-stone-700">
            California is holding this money for them. We only count our strongest matches. From the State
            Controller&apos;s file dated <span className="font-semibold">{formatDate(index.fileDate)}</span>.
          </p>
        )}
      </section>

      <section aria-labelledby="search-title" className="space-y-4 rounded-2xl bg-white p-5 shadow-sm sm:p-6">
        <h2 id="search-title" className="text-2xl font-bold">Is your group owed money?</h2>
        <form action="/" method="get" role="search" className="flex flex-col gap-3 sm:flex-row">
          <label htmlFor="q" className="sr-only">Charity, PTA, booster club or town</label>
          <Suspense fallback={<SearchInput defaultValue="" />}>
            {searchParams.then((sp) => <SearchInput defaultValue={firstString(sp.q)} />)}
          </Suspense>
          <button type="submit" className="min-h-12 rounded-xl bg-emerald-800 px-6 text-lg font-semibold text-white hover:bg-emerald-900 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-emerald-700">
            Search
          </button>
        </form>
        <Suspense fallback={null}>
          {searchParams.then((sp) => <Results query={firstString(sp.q)} />)}
        </Suspense>
      </section>
    </div>
  );
}

function firstString(v: string | string[] | undefined): string {
  return (Array.isArray(v) ? v[0] : v ?? "").slice(0, 100);
}

function SearchInput({ defaultValue }: { defaultValue: string }) {
  return (
    <input
      id="q" name="q" type="search" defaultValue={defaultValue} autoComplete="off"
      placeholder="Type a charity, PTA or town"
      className="min-h-12 flex-1 rounded-xl bg-stone-100 px-4 text-lg placeholder:text-stone-500 focus-visible:outline-3 focus-visible:outline-emerald-700"
    />
  );
}

function Results({ query }: { query: string }) {
  if (!query.trim()) return null;
  const found = searchOrgs(readIndex().orgs, query);
  return (
    <div aria-live="polite" className="space-y-3">
      <p className="text-base text-stone-700">
        {found.length === 0
          ? `Nothing found for "${query}". Try one word from the name, or the town.`
          : `${found.length} ${found.length === 1 ? "group" : "groups"} found for "${query}".`}
      </p>
      <ul className="space-y-2">
        {found.map((o) => (
          <li key={o.ein}>
            <Link href={`/org/${o.ein}`} className="block rounded-xl bg-stone-100 px-4 py-3 hover:bg-emerald-50 focus-visible:outline-3 focus-visible:outline-emerald-700">
              <span className="block text-lg font-semibold">{o.name}</span>
              <span className="block text-stone-700">{o.city}{o.county ? `, ${o.county}` : ""}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
