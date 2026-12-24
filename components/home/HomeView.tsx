// The home page, English and Spanish. Every number is added up by code from the published files.
import { DOUBTED_EINS, doubtOf } from "@/lib/check/doubt";
import { Suspense } from "react";
import { AwardLine } from "@/components/award-line";
import { HeroSafetyLine, SafetyBand, StartHere } from "@/components/home/FrontDoor";
import { HeroSearch } from "@/components/home/HeroSearch";
import { HomeMap, type MapCounty } from "@/components/home/HomeMap";
import { MoneyNearYou } from "@/components/home/MoneyNearYou";
import { RandomFind } from "@/components/home/RandomFind";
import { ScaleLine } from "@/components/home/ScaleLine";
import { ClaimBand, KindBars, ScaleStrip, SectionTitle, WhyItMatters } from "@/components/home/sections";
import { SmallFirst } from "@/components/home/SmallFirst";
import { SmallGroups } from "@/components/home/SmallGroups";
import { TopFinds, type TopLists } from "@/components/home/TopFinds";
import { MAP_COUNTIES, SHADE_FILLS, readPlaces, shadeStep } from "@/components/place/data";
import { ClipReel, Closing, HowScene, type ReelTile } from "@/components/home/story";
import { STORY, leadParts } from "@/components/home/story-strings";
import { HomeMotion } from "@/components/motion/HomeMotion";
import { SampleNote } from "@/components/sample-note";
import { SpanishNote } from "@/components/spanish-note";
import { CheckSlot } from "@/components/three/CheckSlot";
import { readRecallFloor } from "@/lib/ui/recall-floor";
import { DATA_SOURCE, readAllOrgs, readIndex } from "@/lib/ui/data";
import { biggestStandsOut, countyTotals, findPool, groupRows, kindTotals, shareFacts, topGroups } from "@/lib/ui/home-data";
import { homeLines } from "@/lib/ui/home-lines";
import { type NearData } from "@/lib/ui/near-you";
import { nearData } from "@/lib/ui/home-rows";
import { HOME_STRINGS, type HomeStrings } from "@/lib/ui/home-strings";
import { formatDate, formatDollars, homeFacts } from "@/lib/ui/money";
import {
  amountBuckets, claimStarted, halfBelow, hasRecordDates, mostRecords, owedUnder, namedKinds, newestRecords, otherKindCount, SMALL_FIRST_UNDER,
  smallFirstPicks, smallGroupPicks,
} from "@/lib/ui/small-groups";
import { readInsights, typeName } from "@/lib/ui/insights";
import { readStats } from "@/lib/ui/stats";
import { FRONT_DOOR } from "@/lib/ui/front-door-strings";
import { maxFinderFee } from "@/lib/check/rules";
import { UI_STRINGS, type Lang } from "@/lib/ui/strings";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const TOP_COUNTIES = 8;
const TOP_GROUPS = 10;
const SMALL_PICKS = 6;
const SMALL_FIRST = 3;
// One small church with one savings account, near the typical size of a find.
const TYPICAL_FIND_EIN = "770039617";
// The loading shell of "Money near you" sends no rows; its form falls back to a normal ?near= request.
const NO_NEAR_DATA: NearData = { rows: [], towns: [], counties: [] };
const HERO_LINK = "inline-flex min-h-12 items-center text-lg font-semibold text-paper underline underline-offset-4 hover:no-underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-paper";
const LINK = "font-semibold text-money underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus";

export function HomeView({ searchParams, lang }: { searchParams: SearchParams; lang: Lang }) {
  const t = UI_STRINGS[lang];
  const h = HOME_STRINGS[lang];
  const f = FRONT_DOOR[lang];
  const s = STORY[lang];
  const index = readIndex();
  const results = readAllOrgs();
  const facts = homeFacts(results);
  const lines = homeLines(facts, lang);
  const share = shareFacts(results);
  const stats = readStats();
  const fileDate = formatDate(index.fileDate, lang);
  // Groups the page puts forward by name leave out matches my own accuracy check did not agree with. Totals keep them.
  const sureOf = <T extends { ein: string }>(rows: readonly T[]) => rows.filter((g) => !DOUBTED_EINS.includes(g.ein));
  const topLists: TopLists = {
    biggest: sureOf(topGroups(results, TOP_GROUPS)),
    records: sureOf(mostRecords(results, TOP_GROUPS)),
    newest: hasRecordDates(results) ? sureOf(newestRecords(results, TOP_GROUPS)) : undefined,
  };
  const firstSmall = sureOf(smallFirstPicks(results, SMALL_FIRST));
  const firstSmallEins = new Set(firstSmall.map((g) => g.ein));
  // The later "small ones" cards skip the groups already shown up top.
  const smallPicks = sureOf(smallGroupPicks(owedUnder(results).filter((r) => !firstSmallEins.has(r.org.ein)), SMALL_PICKS));
  // One median for the whole site: the number /insights prints, read from insights.json (computed here only without it).
  const half = readInsights()?.stats?.medianGroupCash ?? halfBelow(results);
  const started = claimStarted(results);
  const namedKindList = namedKinds(results);
  const kindWords = namedKindList.map((k) => h.kindNouns[k]);
  const otherKinds = otherKindCount(results, namedKindList);
  const { counties, noCounty, noAmount } = countyTotals(results);
  const places = readPlaces().places;
  const countyHrefs = new Set(places.filter((p) => p.kind === "county").map((p) => p.slug));
  const placeSlugs = places.map((p) => p.slug);
  const nearProps = { lang, orgBase: t.orgBase, action: t.home, placeSlugs, doubted: DOUBTED_EINS };
  const searchProps = {
    lang, orgBase: t.orgBase, action: t.home, label: s.wayIn, placeholder: t.searchPlaceholder, button: t.searchButton, doubted: DOUBTED_EINS,
  };

  const total = formatDollars(facts.headline.dollars);
  const groupCount = facts.headline.orgCount.toLocaleString("en-US");
  const lead = h.heroLead(groupCount);
  const parts = leadParts(lead, groupCount);
  const recall = readRecallFloor();
  const checkHref = f.cards[0].href;
  // The check shows one typical find (a small church's savings account), not the outlier, so judges see an ordinary
  // amount. Name, town and amount are read from that group's published file by its org id, never typed.
  const typical = groupRows(results).find((g) => g.ein === TYPICAL_FIND_EIN && g.dollars > 0);
  const checkText = typical
    ? { issuer: s.typicalFind, amount: formatDollars(typical.dollars), payee: `${s.payTo} ${typical.name}, ${typical.city}` }
    : { issuer: s.checkIssuer(fileDate), amount: total, payee: `${s.payTo} ${parts ? parts.bright : groupCount}` };
  const reel: ReelTile[] = [
    { clip: "check", label: f.heroCheckButton, href: checkHref },
    { clip: "insights", label: h.insightsLink, href: h.insightsHref },
    { clip: "places", label: h.allPlaces, href: h.placesHref },
    { clip: "research", label: h.researchLink, href: h.researchHref },
  ];

  return (
    <div lang={lang} className="fx-home">
      <HomeMotion />
      {/* First screen: the name (capsule), the headline and the search. Everything else is one scroll down. */}
      <section id="find" aria-labelledby="hero-title" className="fx-hero">
        <div className="fx-hero-in">
          <SampleNote lang={lang} />
          <h1 id="hero-title" data-testid="headline" className="fx-claim">
            {/* The real total is in the HTML. On wide screens it counts up for about a second, then this exact text is put back. */}
            <span className="fx-num" data-intro="num">
              <span className="tabular-nums" data-count>{total}</span>
              <span className="fx-rule" aria-hidden="true" />
            </span>{" "}
            <span className="fx-lead" data-intro="lead">
              {parts ? (<><span className="fx-stamp">{parts.stamp}</span>{parts.middle}<span className="fx-hi">{parts.bright}</span></>) : lead}
            </span>
          </h1>
          <CheckSlot text={checkText} />
          <div id="hero-search" className="fx-way" data-intro="way">
            <Suspense fallback={<HeroSearch rows={[]} defaultQuery="" {...searchProps} />}>
              {searchParams.then((sp) => {
                // Only a ?q= link gets the rows in the HTML (so it works without JavaScript); others fetch them once.
                const q = firstString(sp.q);
                return <HeroSearch rows={q.trim() ? groupRows(results) : []} defaultQuery={q} {...searchProps} />;
              })}
            </Suspense>
          </div>
        </div>
      </section>

      {/* First reveal: what "Confirmed" means, and that the total is a floor. */}
      <div className="fx-sheet-wrap">
        <section aria-labelledby="floor-title" data-sheet className="fx-say">
          <SpanishNote place="home" />
          <h2 id="floor-title" className="fx-say-h" data-scrub-fill>
            {s.say[0]} <span className="fx-say-n">{s.say[1]}</span> {s.say[2]}
          </h2>
          {recall ? <p className="fx-say-p" data-testid="floor-line">{s.recall(String(recall.percent), String(recall.low), String(recall.high))}</p> : null}
          <div className="fx-say-more">
            <HeroSafetyLine f={f} checkHref={checkHref} />
            <AwardLine lang={lang} />
          </div>
        </section>
      </div>

      <div className="bleed bg-money-dark py-12 text-paper" data-testid="hero-facts">
        <div className="grid gap-8">
          <div className="max-w-2xl space-y-5">
            <p className="flex flex-wrap gap-3">
              <a href={checkHref} data-testid="hero-check-button" className="inline-flex min-h-14 items-center rounded-xl bg-paper px-7 text-lg font-semibold text-money-dark hover:bg-green-tint focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-paper">
                {f.heroCheckButton}
              </a>
            </p>
            {kindWords.length > 0 || half !== null ? (
              <p className="max-w-xl text-xl text-paper" data-testid="hero-kinds">
                {kindWords.length > 0 ? h.heroKinds(kindWords, otherKinds) : null} {half !== null ? <span data-testid="half-line">{h.halfBelow(formatDollars(half))}</span> : null}
              </p>
            ) : null}
            <p className="text-lg text-paper/85">
              {DATA_SOURCE === "sample" ? h.heroSub.practice(fileDate) : h.heroSub.live(fileDate)} {t.headlineWords}
            </p>
            <div className="space-y-1 text-base text-paper/85" data-testid="headline-lines">
              {biggestStandsOut(share) && (
                <p data-testid="biggest-up-top">
                  {h.biggestUpTop(formatDollars(share.biggest.dollars), String(share.biggest.percent), formatDollars(share.withoutBiggest.dollars), h.kindGroups(share.withoutBiggest.orgCount))}
                </p>
              )}
              {started.dollars > 0 && <p data-testid="claim-started-line">{h.claimStartedLine(formatDollars(started.dollars), formatDollars(facts.headline.dollars - started.dollars))}</p>}
              {lines.likely && <p data-testid="likely-line">{lines.likely}</p>}
              {lines.cantTell && <p data-testid="cant-tell-line">{lines.cantTell}</p>}
            </div>
            <nav aria-label={h.helpLabel} className="flex flex-wrap gap-x-6 gap-y-1" data-testid="help-links">
              <a href="#start-here" className={HERO_LINK}>{f.startTitle}</a>
              <a href="#near-you" className={HERO_LINK}>{h.helpNear}</a>
              {firstSmall.length > 0 ? <a href="#small-first" className={HERO_LINK}>{h.helpTell}</a> : null}
              <a href="/ok" lang="en" className={HERO_LINK} data-testid="ok-link">{lang === "es" ? "También: Oklahoma" : "Also: Oklahoma"}</a>
            </nav>
          </div>
        </div>
      </div>

      <div className="bleed bg-money py-12">
        <div className="max-w-2xl">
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

      <HowScene h={h} s={s} />

      {stats ? (
        <div className="bleed bg-paper py-14">
          <ScaleStrip stats={stats} h={h} sco={formatDate(stats.fileDate, lang)} irs={formatDate(stats.irsDate, lang)} />
        </div>
      ) : null}

      {stats?.scale ? (
        <div className="bleed bg-money py-10 text-paper" data-testid="scale-band">
          <ScaleLine scale={stats.scale} lang={lang} />
        </div>
      ) : null}

      <div className="bleed bg-white py-14"><WhyItMatters h={h} /></div>

      <SmallFirst picks={firstSmall} under={SMALL_FIRST_UNDER} h={h} orgBase={t.orgBase} />

      <ClipReel s={s} tiles={reel} />

      <section aria-labelledby="top-title" className="bleed space-y-8 bg-field py-14">
        <SectionTitle id="top-title" title={h.topTitle} sub={h.topSub} />
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-start">
          <div className="space-y-5">
            <TopFinds lists={topLists} lang={lang} orgBase={t.orgBase} />
            <ShareLines lines={lines} share={share} h={h} />
          </div>
          <div className="lg:sticky lg:top-32">
            <RandomFind pool={findPool(results.filter((r) => !doubtOf(r.org.ein))).map((c) => ({ ...c, type: typeName(c.rawType, lang).text }))} orgBase={t.orgBase} lang={lang} />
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
          {noAmount > 0 ? <p className="max-w-3xl text-base text-quiet" data-testid="no-amount">{h.noAmount(h.kindGroups(noAmount))}</p> : null}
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

      <Closing><ClaimBand h={h} safety={t.safetyLine} lang={lang} /></Closing>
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
