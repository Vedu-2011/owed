import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { okCounties, okGroupRows, OK_BLIND_CHECK, OK_CLAIM_URL, readOkIndex } from "@/lib/ui/ok-data";
import { formatDate, formatDollars } from "@/lib/ui/money";
import { searchOrgs } from "@/lib/ui/search";

export const metadata: Metadata = { title: "Oklahoma: money the State is holding for charities", description: "Search for money the State of Oklahoma is holding for charities, and claim it for free on the State's own site." };

const TOP = 15;
const SEARCH_SHOWN = 25;
const LINK = "font-semibold text-money underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus";
const CARD = "rounded-2xl bg-white shadow-[0_1px_2px_rgb(28_36_32/.06),0_4px_16px_rgb(28_36_32/.06)]";

export default function OklahomaPage({ searchParams }: PageProps<"/ok">) {
  const index = readOkIndex();
  const counties = okCounties();
  const c = index.totals.confirmed;

  return (
    <div className="space-y-10">
      <section aria-labelledby="ok-title" className="space-y-4">
        <p><Link href="/" className={LINK}>← Back to California</Link></p>
        <h1 id="ok-title" className="font-heading text-4xl leading-tight sm:text-5xl">Oklahoma</h1>
        <p className="text-2xl font-semibold" data-testid="ok-total">
          <span className="tabular-nums text-money">{formatDollars(c.dollars, { cents: true })}</span> in confirmed matches for {c.orgs} groups
        </p>
        <div className="space-y-2 rounded-2xl bg-amber-tint p-5 text-base text-amber-ink" data-testid="ok-banner">
          <p>
            This is <strong>Oklahoma&apos;s file, dated {formatDate(index.fileDate)}</strong>, matched to the IRS list of nonprofits dated {formatDate(index.irsDate)}.
            It is a separate list. It is never added to the California number.
          </p>
          <p>
            Blind check: {OK_BLIND_CHECK.right} right, {OK_BLIND_CHECK.wrong} wrong out of {OK_BLIND_CHECK.of} matches I drew at random.
            Two AI reviewers did the check, not a person.
          </p>
          <p>
            Oklahoma&apos;s file lists properties of every size, so these numbers cannot be compared with California&apos;s $500-and-up list.
            It also does not say whether anyone has claimed a property, so I say &ldquo;reported&rdquo;, not &ldquo;unclaimed right now&rdquo;.
          </p>
        </div>
        <p className="max-w-prose text-lg">
          Owed is not the State. Claiming is free on <a href={OK_CLAIM_URL} className={LINK}>Oklahoma&apos;s official site</a>. Never pay anyone to claim.
        </p>
      </section>

      <Suspense fallback={<FindSection q="" />}>
        {searchParams.then((sp) => <FindSection q={(Array.isArray(sp.q) ? sp.q[0] : sp.q)?.slice(0, 100).trim() ?? ""} />)}
      </Suspense>

      <section aria-labelledby="ok-counties" className="space-y-4">
        <h2 id="ok-counties" className="font-heading text-3xl">By county</h2>
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Oklahoma counties, confirmed money">
          <table className={`w-full text-left text-lg ${CARD}`}>
            <caption className="sr-only">Confirmed matches by Oklahoma county</caption>
            <thead><tr className="bg-field text-base"><th scope="col" className="px-4 py-3">County</th><th scope="col" className="px-4 py-3">Groups</th><th scope="col" className="px-4 py-3">Confirmed</th></tr></thead>
            <tbody>
              {counties.map((k) => (
                <tr key={k.name}><th scope="row" className="px-4 py-2 font-normal">{k.name}</th><td className="px-4 py-2 tabular-nums">{k.groups}</td><td className="px-4 py-2 tabular-nums">{formatDollars(k.dollars, { cents: true })}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-base text-quiet">Groups with no county on file are in the total but not in this table.</p>
      </section>
    </div>
  );
}

function FindSection({ q }: { q: string }) {
  const rows = okGroupRows();
  const found = q ? searchOrgs(rows, q) : [];
  const list = q ? found.slice(0, SEARCH_SHOWN) : rows.filter((r) => r.dollars > 0).slice(0, TOP);
  return (
    <section aria-labelledby="ok-find" className="space-y-4">
        <h2 id="ok-find" className="font-heading text-3xl">Find your group</h2>
        <form action="/ok" method="get" role="search" className="flex flex-col gap-3 sm:flex-row">
          <label htmlFor="ok-q" className="sr-only">Group name or city</label>
          <input id="ok-q" name="q" defaultValue={q} maxLength={100} autoComplete="off" placeholder="Group name or city"
            className="min-h-14 flex-1 rounded-xl bg-white px-4 text-lg shadow-[0_1px_2px_rgb(28_36_32/.12),0_4px_12px_rgb(28_36_32/.08)] focus-visible:outline-3 focus-visible:outline-focus" />
          <button type="submit" className="min-h-14 rounded-xl bg-money px-7 text-lg font-semibold text-white hover:bg-money-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus">Search</button>
        </form>
        {q && found.length === 0 ? <p className="text-lg" data-testid="ok-none">No Oklahoma group matches &ldquo;{q}&rdquo;. Try fewer words.</p> : null}
        <h3 className="text-2xl font-bold">{q ? `Groups matching “${q}”` : "Groups with the most confirmed money"}</h3>
        <ul className="space-y-3" data-testid="ok-list">
          {list.map((g) => (
            <li key={g.ein} className={`flex items-baseline justify-between gap-4 p-5 ${CARD}`}>
              <span>
                <Link href={`/ok/org/${g.ein}`} className="text-xl font-semibold text-money underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-focus">{g.name}</Link>
                <span className="block text-base text-quiet">{g.city}{g.county ? `, ${g.county}` : ""}</span>
              </span>
              <span className="font-semibold tabular-nums">{g.dollars > 0 ? formatDollars(g.dollars, { cents: true }) : "No confirmed cash"}</span>
            </li>
          ))}
        </ul>
      </section>
  );
}
