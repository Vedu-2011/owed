// The home page, English and Spanish. Every number is added up by code from the published files.
import { Suspense } from "react";
import { HeroSafetyLine, SafetyBand, StartHere } from "@/components/home/FrontDoor";
import { HeroSearch } from "@/components/home/HeroSearch";
import { CheckStub, HeroCheck } from "@/components/home/HeroCheck";
import { CHECK_STRINGS, micrLine } from "@/lib/ui/check-strings";
import { HomeMap, type MapCounty } from "@/components/home/HomeMap";
import { MoneyNearYou } from "@/components/home/MoneyNearYou";
import { RandomFind } from "@/components/home/RandomFind";
import { ScaleLine } from "@/components/home/ScaleLine";
import { ClaimBand, HowSteps, KindBars, ScaleStrip, SectionTitle, WhyItMatters } from "@/components/home/sections";
import { SmallFirst } from "@/components/home/SmallFirst";
import { SmallGroups } from "@/components/home/SmallGroups";
import { TopFinds, type TopLists } from "@/components/home/TopFinds";
import { MAP_COUNTIES, SHADE_FILLS, readPlaces, shadeStep } from "@/components/place/data";
import { SampleNote } from "@/components/sample-note";
import { DATA_SOURCE, readAllOrgs, readIndex } from "@/lib/ui/data";
import { biggestStandsOut, countyTotals, findPool, groupRows, kindTotals, shareFacts, topGroups } from "@/lib/ui/home-data";
import { homeLines } from "@/lib/ui/home-lines";
import { type NearData } from "@/lib/ui/near-you";
import { nearData } from "@/lib/ui/home-rows";
import { HOME_STRINGS, type HomeStrings } from "@/lib/ui/home-strings";
import { formatDate, formatDollars, homeFacts } from "@/lib/ui/money";
import {
  amountBuckets, claimStarted, halfBelow, hasRecordDates, mostRecords, namedKinds, newestRecords, otherKindCount, SMALL_FIRST_UNDER,
  smallFirstPicks, smallGroupPicks,
} from "@/lib/ui/small-groups";
import { readInsights } from "@/lib/ui/insights";
import { readStats } from "@/lib/ui/stats";
import { FRONT_DOOR } from "@/lib/ui/front-door-strings";
import { maxFinderFee } from "@/lib/check/rules";
import { UI_STRINGS, type Lang } from "@/lib/ui/strings";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const TOP_COUNTIES = 8;
const TOP_GROUPS = 10;
const SMALL_PICKS = 6;
const SMALL_FIRST = 3;
// The loading shell of "Money near you" sends no rows; its form falls back to a normal ?near= request.
const NO_NEAR_DATA: NearData = { rows: [], towns: [], counties: [] };
const STUB_LINK = "inline-flex min-h-12 items-center text-lg font-semibold text-money underline decoration-2 underline-offset-4 hover:no-underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus";
const LINK = "font-semibold text-money underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus";

export function HomeView({ searchParams, lang }: { searchParams: SearchParams; lang: Lang }) {
  const t = UI_STRINGS[lang];
  const h = HOME_STRINGS[lang];
  const f = FRONT_DOOR[lang];
  const c = CHECK_STRINGS[lang];
  const index = readIndex();
  const results = readAllOrgs();
  const facts = homeFacts(results);
  const lines = homeLines(facts, lang);
  const share = shareFacts(results);
  const stats = readStats();
  const fileDate = formatDate(index.fileDate, lang);
  const topLists: TopLists = {
    biggest: topGroups(results, TOP_GROUPS),
    records: mostRecords(results, TOP_GROUPS),
    newest: hasRecordDates(results) ? newestRecords(results, TOP_GROUPS) : undefined,
  };
  const firstSmall = smallFirstPicks(results, SMALL_FIRST);
  const firstSmallEins = new Set(firstSmall.map((g) => g.ein));
  // The later "small ones" cards skip the groups already shown up top.
  const smallPicks = smallGroupPicks(results.filter((r) => !firstSmallEins.has(r.org.ein)), SMALL_PICKS);
  // One median for the whole site: the number /insights prints, read from insights.json (computed here only without it).
  const half = readInsights()?.stats?.medianGroupCash ?? halfBelow(results);
  const started = claimStarted(results);
  const namedKindList = namedKinds(results);
  const kindWords = namedKindList.map((k) => h.kindNouns[k]);
  const otherKinds = otherKindCount(results, namedKindList);
  const { counties, noCounty } = countyTotals(results);
  const places = readPlaces().places;
  const countyHrefs = new Set(places.filter((p) => p.kind === "county").map((p) => p.slug));
  const placeSlugs = places.map((p) => p.slug);
  const nearProps = { lang, orgBase: t.orgBase, action: t.home, placeSlugs };
  const searchProps = {
    lang, orgBase: t.orgBase, action: t.home, label: h.findTitle, placeholder: t.searchPlaceholder, button: t.searchButton, payTo: c.payTo,
  };

  return (
    <div lang={lang} className="-mt-6">
      <section id="find" aria-labelledby="hero-title" className="bleed bg-money pt-6 pb-12 sm:pt-12 sm:pb-16">
        <div className="reveal mx-auto max-w-5xl">
          <HeroCheck
            c={c}
            fileDate={fileDate}
            micr={micrLine(index.fileDate, facts.headline.orgCount, facts.headline.dollars)}
            note={<SampleNote lang={lang} />}
            headline={
              <h1 id="hero-title" data-testid="headline" className="grid gap-3 lg:grid-cols-[auto_1fr] lg:items-end lg:gap-10">
                {/* No count-up: a paused video frame or a screenshot must always show the real total. */}
                <span className="block w-fit bg-white/85 px-3 py-1 font-mono text-[2.75rem] font-semibold leading-none tracking-[-0.04em] text-money shadow-[inset_0_0_0_2px_var(--color-ink)] sm:px-5 sm:py-3 sm:text-7xl xl:text-[7rem]">
                  <span className="tabular-nums">{formatDollars(facts.headline.dollars)}</span>
                </span>{" "}
                <span className="block max-w-md text-2xl font-semibold leading-tight text-ink sm:text-3xl lg:pb-2">
                  {h.heroLead(facts.headline.orgCount.toLocaleString("en-US"))}
                </span>
              </h1>
            }
            search={
              <Suspense fallback={<HeroSearch rows={[]} defaultQuery="" {...searchProps} />}>
                {searchParams.then((sp) => {
                  // Only a ?q= link gets the rows in the HTML (so it works without JavaScript); others fetch them once.
                  const q = firstString(sp.q);
                  return <HeroSearch rows={q.trim() ? groupRows(results) : []} defaultQuery={q} {...searchProps} />;
                })}
              </Suspense>
            }
            stamp={<HeroSafetyLine f={f} checkHref={f.cards[0].href} />}
          />
          <CheckStub title={c.stubTitle}>
            <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:items-start">
              <div className="space-y-4">
                {kindWords.length > 0 || half !== null ? (
                  <p className="text-xl" data-testid="hero-kinds">
                    {kindWords.length > 0 ? h.heroKinds(kindWords, otherKinds) : null} {half !== null ? <span data-testid="half-line">{h.halfBelow(formatDollars(half))}</span> : null}
                  </p>
                ) : null}
                <p className="text-lg">
                  {DATA_SOURCE === "sample" ? h.heroSub.practice(fileDate) : h.heroSub.live(fileDate)} {t.headlineWords}
                </p>
                <div className="space-y-1 text-base text-quiet" data-testid="headline-lines">
                  {biggestStandsOut(share) && (
                    <p data-testid="biggest-up-top">
                      {h.biggestUpTop(formatDollars(share.biggest.dollars), String(share.biggest.percent), formatDollars(share.withoutBiggest.dollars), h.kindGroups(share.withoutBiggest.orgCount))}
                    </p>
                  )}
                  {started.dollars > 0 && <p data-testid="claim-started-line">{h.claimStartedLine(formatDollars(started.dollars), formatDollars(facts.headline.dollars - started.dollars))}</p>}
                  {lines.likely && <p data-testid="likely-line">{lines.likely}</p>}
                  {lines.cantTell && <p data-testid="cant-tell-line">{lines.cantTell}</p>}
                </div>
              </div>
              <div className="space-y-6">
                {stats?.scale ? <ScaleLine scale={stats.scale} lang={lang} /> : null}
                <nav aria-label={h.helpLabel} className="flex flex-wrap gap-x-6 gap-y-1" data-testid="help-links">
                  <a href={c.methodHref} className={STUB_LINK} data-testid="how-i-got-this">{c.howIGotThis}</a>
                  <a href={f.cards[0].href} data-testid="hero-check-button" className={STUB_LINK}>{f.cards[0].title}</a>
                  <a href="#start-here" className={STUB_LINK}>{f.cards[2].title}</a>
                  <a href="#near-you" className={STUB_LINK}>{h.helpNear}</a>
                  {firstSmall.length > 0 ? <a href="#small-first" className={STUB_LINK}>{h.helpTell}</a> : null}
                  <a href="/ok" lang="en" className={STUB_LINK} data-testid="ok-link">{lang === "es" ? "También: Oklahoma" : "Also: Oklahoma"}</a>
                </nav>
              </div>
            </div>
          </CheckStub>
        </div>
      </section>

      <div className="bleed bg-paper py-12">
        <div className="mx-auto max-w-3xl">
          <Suspense fallback={<MoneyNearYou {...nearProps} data={NO_NEAR_DATA} defaultQuery="" />}>
            {searchParams.then((sp) => {
              const q = firstString(sp.near);
              return <MoneyNearYou {...nearProps} data={q.trim() ? nearData(results, places) : NO_NEAR_DATA} defaultQuery={q} />;
            })}
          </Suspense>
        </div>
      </div>

      <div className="bleed bg-amber-tint/60 py-14">
        <SafetyBand
          f={f}
          total={formatDollars(facts.headline.dollars)}
          groups={h.kindGroups(facts.headline.orgCount)}
          fee={formatDollars(maxFinderFee(facts.headline.dollars))}
          safety={t.safetyLine}
        />
      </div>

      <div className="bleed bg-white py-14"><StartHere f={f} /></div>

      {stats ? (
        <div className="bleed bg-paper py-14">
          <ScaleStrip stats={stats} h={h} sco={formatDate(stats.fileDate, lang)} irs={formatDate(stats.irsDate, lang)} />
        </div>
      ) : null}

      <div className="bleed bg-white py-14"><WhyItMatters h={h} /></div>

      <SmallFirst picks={firstSmall} under={SMALL_FIRST_UNDER} h={h} orgBase={t.orgBase} />

      <section aria-labelledby="top-title" className="bleed space-y-8 bg-field py-14">
        <SectionTitle id="top-title" title={h.topTitle} sub={h.topSub} />
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-start">
          <div className="space-y-5">
            <TopFinds lists={topLists} lang={lang} orgBase={t.orgBase} />
            <ShareLines lines={lines} share={share} h={h} />
          </div>
          <div className="lg:sticky lg:top-32">
            <RandomFind pool={findPool(results)} orgBase={t.orgBase} lang={lang} />
          </div>
        </div>
      </section>

      <SmallGroups buckets={amountBuckets(results)} picks={smallPicks} h={h} orgBase={t.orgBase} />

      <section aria-labelledby="map-title" className="bleed space-y-8 bg-paper py-14">
        <SectionTitle id="map-title" title={h.mapTitle} sub={h.mapSub} />
        <HomeMap counties={mapCounties(counties, countyHrefs)} top={counties.slice(0, TOP_COUNTIES)} legend={SHADE_FILLS} lang={lang} />
        <div className="space-y-2">
          {noCounty.orgCount > 0 ? (
            <p className="max-w-3xl text-base text-quiet" data-testid="no-county">{h.noCounty(h.kindGroups(noCounty.orgCount), formatDollars(noCounty.dollars))}</p>
          ) : null}
          <a href={h.placesHref} className={`inline-flex min-h-12 items-center text-lg ${LINK}`}>{h.allPlaces}</a>
        </div>
      </section>

      <section aria-labelledby="kind-title" className="bleed space-y-8 bg-green-tint py-14">
        <SectionTitle id="kind-title" title={h.kindTitle} sub={h.kindSub} />
        <div className="max-w-3xl"><KindBars kinds={kindTotals(results)} h={h} /></div>
        <p className="flex flex-wrap gap-x-8">
          <a href={h.insightsHref} className={`inline-flex min-h-12 items-center text-lg ${LINK}`} data-testid="insights-link">{h.insightsLink}</a>
          <a href={h.researchHref} className={`inline-flex min-h-12 items-center text-lg ${LINK}`} data-testid="research-link">{h.researchLink}</a>
        </p>
      </section>

      <div className="bleed bg-paper py-14"><HowSteps h={h} /></div>

      <div className="bleed bg-white py-14"><ClaimBand h={h} safety={t.safetyLine} lang={lang} /></div>
    </div>
  );
}

function ShareLines({ lines, share, h }: { lines: ReturnType<typeof homeLines>; share: ReturnType<typeof shareFacts>; h: HomeStrings }) {
  if (!lines.biggest) return null;
  return (
    <div className="space-y-1 rounded-xl bg-white/70 p-4 text-lg">
      <p data-testid="biggest-line">{lines.biggest}</p>
      {share && share.withoutBiggest.orgCount > 0 ? (
        <p data-testid="without-biggest-line">
          {h.withoutBiggest(formatDollars(share.withoutBiggest.dollars), h.kindGroups(share.withoutBiggest.orgCount))}
        </p>
      ) : null}
    </div>
  );
}

function mapCounties(counties: ReturnType<typeof countyTotals>["counties"], hrefs: ReadonlySet<string>): MapCounty[] {
  const bySlug = new Map(counties.map((c) => [c.slug, c]));
  const max = Math.max(0, ...counties.map((c) => c.dollars));
  return MAP_COUNTIES.map((m) => {
    const c = bySlug.get(m.slug);
    const dollars = c?.dollars ?? 0;
    return {
      slug: m.slug, name: c?.name ?? `${m.name} County`, dollars, orgCount: c?.orgCount ?? 0,
      fill: SHADE_FILLS[shadeStep(dollars, max)], href: hrefs.has(m.slug) ? `/place/${m.slug}` : null,
    };
  });
}

function firstString(v: string | string[] | undefined): string {
  return (Array.isArray(v) ? v[0] : v ?? "").slice(0, 100);
}
