"use client";
// "Money near you" in the home hero: type a ZIP code or a town, see the groups there and in the rest of the county,
// with that county marked on a small California map. The result is kept in the address bar (?near=), so a shared link
// opens with it shown. Only published data is used (lib/ui/near-you.ts); an empty result says so and links to the State.
import Link from "next/link";
import { useId, useMemo, useState, type FormEvent } from "react";
import countyMap from "@/components/place/ca-counties.json";
import { formatDollars } from "@/lib/ui/money";
import { placeSlug } from "@/lib/ui/home-data";
import { MAX_QUERY, nearYou, type NearData, type NearResult, type NearRow } from "@/lib/ui/near-you";
import { NEAR_STRINGS, type NearStrings } from "@/lib/ui/near-strings";
import { STATE_SEARCH_URL } from "@/lib/ui/sourced";
import { DOUBT_TAG } from "@/lib/ui/doubt-words";
import type { Lang } from "@/lib/ui/strings";
import { useHomeData } from "@/lib/ui/use-home-data";

const hasNear = (d: NearData) => d.rows.length > 0;
const pickNear = (d: { near: NearData }) => d.near;

const HERE_SHOWN = 5;
const NEARBY_SHOWN = 4;
const LINK = "inline-flex min-h-12 items-center font-semibold text-money underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus";

interface Props {
  data: NearData;
  lang: Lang;
  orgBase: string;
  action: string;
  defaultQuery: string;
  /** Slugs that have a /place page. */
  placeSlugs: readonly string[];
  /** Groups whose match my accuracy check did not agree with: never tagged "confirmed". */
  doubted?: readonly string[];
}

export function MoneyNearYou({ data: givenData, lang, orgBase, action, defaultQuery, placeSlugs, doubted = [] }: Props) {
  const w = NEAR_STRINGS[lang];
  // Rows come from the server only for a ?near= link; otherwise they load from /api/home-data after the page shows.
  const data = useHomeData(givenData, hasNear, pickNear);
  const ids = { input: useId(), hint: useId(), title: useId() };
  const [query, setQuery] = useState(defaultQuery);
  const [asked, setAsked] = useState(defaultQuery);
  const result = useMemo(() => nearYou(asked, data), [asked, data]);
  const hrefFor = (name: string | null) => {
    const slug = name ? placeSlug(name) : "";
    return slug && placeSlugs.includes(slug) ? `/place/${slug}` : null;
  };

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    // Still loading (no rows yet): let the browser send ?near= and the server answer.
    if (data.rows.length === 0) return;
    e.preventDefault();
    const q = query.trim().slice(0, MAX_QUERY);
    setAsked(q);
    // Keep the result in the address bar so it can be shared or reloaded; the page does not reload.
    const url = new URL(window.location.href);
    if (q) url.searchParams.set("near", q); else url.searchParams.delete("near");
    window.history.replaceState(null, "", url);
  }

  return (
    <section id="near-you" aria-labelledby={ids.title} className="scroll-mt-32 space-y-4 rounded-2xl bg-paper p-5 text-ink shadow-[0_8px_30px_rgb(0_0_0/.18)]" data-testid="near-you">
      <h2 id={ids.title} className="font-heading text-2xl">{w.title}</h2>
      <form action={action} method="get" onSubmit={onSubmit} className="space-y-2">
        <label htmlFor={ids.input} className="block text-lg font-semibold">{w.label}</label>
        <div className="flex gap-3">
          <input
            id={ids.input} name="near" type="text" inputMode="text" autoComplete="postal-code" value={query} spellCheck={false}
            placeholder={w.placeholder} aria-describedby={ids.hint} maxLength={MAX_QUERY}
            onChange={(e) => setQuery(e.target.value.slice(0, MAX_QUERY))}
            className="min-h-12 min-w-0 flex-1 rounded-xl bg-white px-4 text-lg shadow-[0_1px_2px_rgb(28_36_32/.10),0_2px_8px_rgb(28_36_32/.08)] placeholder:text-quiet focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus"
            data-testid="near-input"
          />
          <button type="submit" className="min-h-12 rounded-xl bg-money px-5 text-lg font-semibold text-paper hover:bg-money-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus">
            {w.button}
          </button>
        </div>
        <p id={ids.hint} className="text-[15px] text-quiet">{w.hint}</p>
      </form>
      <div aria-live="polite" data-testid="near-result">
        <NearBody doubtTag={(ein) => (doubted.includes(ein) ? DOUBT_TAG[lang] : null)} result={result} w={w} orgBase={orgBase} hrefFor={hrefFor} />
      </div>
    </section>
  );
}

function NearBody({ result, w, orgBase, hrefFor, doubtTag }: { result: NearResult; w: NearStrings; orgBase: string; doubtTag: (ein: string) => string | null; hrefFor: (n: string | null) => string | null }) {
  if (result.kind === "empty") return null;
  if (result.kind === "short") return <p className="text-lg font-semibold" data-testid="near-short">{w.short}</p>;
  if (result.kind === "none") {
    return (
      <div className="space-y-2" data-testid="near-none">
        <p className="text-lg font-semibold">{w.none(result.query)}</p>
        <p className="text-base text-quiet">{w.noneHelp}</p>
        <a href={STATE_SEARCH_URL} className={LINK}>{w.stateSearch}</a>
      </div>
    );
  }
  const title = result.by === "zip" ? w.zipHere(result.query, result.place)
    : result.by === "zipArea" ? w.zipArea(result.query, result.place)
    : result.by === "county" ? w.countyHere(result.place) : w.townHere(result.place);
  const sum = result.hereConfirmed;
  const herePlace = result.by === "town" || result.by === "zip" ? result.place : result.by === "county" ? result.place : null;
  const hereHref = hrefFor(herePlace);
  const countyHref = result.by === "county" ? null : hrefFor(result.county);
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-[1fr_auto] items-start gap-4">
        <div className="space-y-1">
          <p className="text-xl font-semibold" data-testid="near-title">{title}</p>
          {result.here.length > 0 ? (
            <p className="text-lg" data-testid="near-sum">
              {sum.orgCount > 0 ? <span className="font-heading text-2xl tabular-nums text-money">{w.sum(formatDollars(sum.dollars), w.groups(sum.orgCount))}</span> : w.noneConfirmedHere}
            </p>
          ) : null}
          {result.county ? <p className="text-base text-quiet" data-testid="near-county">{w.onMap(result.county)}</p> : null}
        </div>
        <MiniMap county={result.county} />
      </div>
      {result.here.length > 0 ? (
        <GroupList rows={result.here} max={HERE_SHOWN} w={w} orgBase={orgBase} href={hereHref} place={herePlace} testId="near-here" doubtTag={doubtTag} />
      ) : null}
      {result.nearby.length > 0 && result.county ? (
        <div className="space-y-1">
          <h3 className="text-lg font-semibold">{w.nearbyTitle(result.county)}</h3>
          <GroupList rows={result.nearby} max={NEARBY_SHOWN} w={w} orgBase={orgBase} href={countyHref} place={result.county} testId="near-nearby" doubtTag={doubtTag} />
        </div>
      ) : null}
    </div>
  );
}

function GroupList({ rows, max, w, orgBase, href, place, testId, doubtTag }: {
  rows: readonly NearRow[]; max: number; w: NearStrings; orgBase: string; href: string | null; place: string | null; testId: string;
  doubtTag: (ein: string) => string | null;
}) {
  const more = rows.length - max;
  return (
    <div className="space-y-1">
      <ul className="space-y-1" data-testid={testId}>
        {rows.slice(0, max).map((r) => (
          <li key={r.ein}>
            <Link
              href={`${orgBase}/${r.ein}`}
              className="grid min-h-12 grid-cols-[1fr_auto] items-center gap-x-4 rounded-xl bg-white px-3 py-2 hover:bg-green-tint focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              <span className="min-w-0">
                <span className="block truncate text-base font-semibold" lang="en">{r.name}</span>
                <span className="block truncate text-[15px] text-quiet" lang="en">{r.city}</span>
              </span>
              <Amount r={r} w={w} doubtTag={doubtTag(r.ein)} />
            </Link>
          </li>
        ))}
      </ul>
      {more > 0 ? (
        <div className="text-base text-quiet">
          <p>{w.more(more)}</p>
          {href && place ? <Link href={href} className={LINK}>{w.seeAll(place)}</Link> : null}
        </div>
      ) : null}
    </div>
  );
}

function Amount({ r, w, doubtTag }: { r: NearRow; w: NearStrings; doubtTag: string | null }) {
  const sure = Math.round(r.confirmed * 100) > 0;
  return (
    <span className="text-right">
      <span className={`block font-heading text-lg tabular-nums ${sure ? "text-money" : "text-amber-ink"}`}>{formatDollars(sure ? r.confirmed : r.likely)}</span>
      <span className={`block text-[15px] ${sure ? "text-quiet" : "text-amber-ink"}`}>{doubtTag ?? (sure ? w.confirmed : w.likely)}</span>
    </span>
  );
}

/** A small California map with one county marked. Decorative: the text above names the county. */
function MiniMap({ county }: { county: string | null }) {
  const slug = county ? placeSlug(county) : null;
  return (
    <svg viewBox={countyMap.viewBox} className="h-auto w-24 sm:w-28" aria-hidden="true" data-testid="near-map" data-county={slug ?? ""}>
      {countyMap.counties.map((s) => (
        <path key={s.slug} d={s.d} fill={s.slug === slug ? "#0E5A3A" : "#E4E0D6"} stroke="#FBF8F2" strokeWidth={1} />
      ))}
      {countyMap.counties.filter((s) => s.slug === slug).map((s) => (
        <path key={`on-${s.slug}`} d={s.d} fill="none" stroke="#B45309" strokeWidth={4} />
      ))}
    </svg>
  );
}
