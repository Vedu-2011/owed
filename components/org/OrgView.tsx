import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { KindIcon } from "@/components/home/KindIcon";
import { MoreRecords } from "@/components/org/MoreRecords";
import { NotUsButton } from "@/components/org/NotUs";
import { NotUsCount } from "@/components/org/NotUsCount";
import { ProofPanel, RelatedGroups } from "@/components/org/Proof";
import { matchedOnlyOnAltName } from "@/lib/ui/proof";
import { ShareButton } from "@/components/org/ShareButton";
import { TellGroup } from "@/components/org/TellGroup";
import { SampleNote } from "@/components/sample-note";
import { SavingsLine } from "@/components/check/SavingsLine";
import { ActionResult } from "@/components/home/ActionResult";
import { asShown } from "@/lib/check/doubt";
import { actionFrom } from "@/lib/check/action";
import { DOUBT_WORDS } from "@/lib/ui/doubt-words";
import { STATE_SEARCH_URL } from "@/lib/ui/sourced";
import { actionStrings } from "@/lib/ui/action-strings";
import type { Match, OrgResult, Property, Tier } from "@/lib/schema";
import { DATA_SOURCE, readAllOrgs, readOrg } from "@/lib/ui/data";
import { OK_CLAIM_URL, readAllOkOrgs, readOkOrg } from "@/lib/ui/ok-data";
import { groupRows, kindGroupOf, plainType } from "@/lib/ui/home-data";
import { HOME_STRINGS } from "@/lib/ui/home-strings";
import { formatDate, formatDollars, tierTotal } from "@/lib/ui/money";
import { typeName } from "@/lib/ui/insights";
import { ORG_STRINGS } from "@/lib/ui/org-strings";
import { UI_STRINGS, type Lang, type UiStrings } from "@/lib/ui/strings";
import { EXTRA_RECORD } from "@/lib/ui/more-records";
import { claimStarted } from "@/lib/ui/small-groups";
import { plainWhy, sameReasonsAs } from "@/lib/ui/why-words";
import { proofMatch } from "@/lib/ui/tell-group";

const TIER_ORDER: Tier[] = ["confirmed", "likely", "cant_tell"];
const TIER_STYLE: Record<Tier, { badge: string; icon: string }> = {
  confirmed: { badge: "bg-green-tint text-green-ink", icon: "✓" },
  likely: { badge: "bg-amber-tint text-amber-ink", icon: "≈" },
  cant_tell: { badge: "bg-gray-tint text-gray-ink", icon: "?" },
};
const RELATED_MAX = 6;
/** Records shown before "Show all N records". */
const RECORDS_FIRST = 6;
const CARD = "rounded-2xl bg-white shadow-[0_1px_2px_rgb(28_36_32/.06),0_4px_16px_rgb(28_36_32/.06)]";

function sameTown(result: OrgResult, ok: boolean) {
  const town = result.org.city.trim().toLowerCase();
  return groupRows(ok ? readAllOkOrgs() : readAllOrgs()).filter((g) => g.ein !== result.org.ein && g.city.trim().toLowerCase() === town).slice(0, RELATED_MAX);
}

export function OrgView({ ein, lang, state = "ca" }: { ein: string; lang: Lang; state?: "ca" | "ok" }) {
  const ok = state === "ok";
  const t = UI_STRINGS[lang];
  const h = HOME_STRINGS[lang];
  const o = ORG_STRINGS[lang];
  const published = ok ? readOkOrg(ein) : readOrg(ein);
  if (!published) notFound();
  // A match my own accuracy check did not agree with is shown as "I can't tell", with one warning and no claim kit.
  const result = ok ? published : asShown(published);

  const { org, properties, matches, fileDate } = result;
  const byId = new Map(properties.map((p) => [p.id, p]));
  const sure = tierTotal(result, "confirmed");
  const likely = tierTotal(result, "likely");
  const bestTier = TIER_ORDER.find((tier) => matches.some((m) => m.tier === tier));
  const proof = proofMatch(result);
  const group = kindGroupOf(org.kind);
  const started = claimStarted([result]).dollars;
  const action = actionFrom(result);
  const doubt = !ok && action.doubt ? DOUBT_WORDS[lang][action.doubt] : null;
  const a = actionStrings(lang);
  // Records in the order they show (strongest tier first); the first few show, the rest wait behind a button.
  const ordered = TIER_ORDER.flatMap((tier) => matches.filter((m) => m.tier === tier));
  const place = new Map(ordered.map((m, i) => [m, i]));

  return (
    <div lang={lang} className="-mt-6">
      <section aria-labelledby="org-title" className="bleed space-y-6 bg-white pt-6 pb-12">
        <Link href={ok ? "/ok" : `${t.home}#find`} className="inline-flex min-h-12 items-center text-lg text-money underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-focus">
          {t.back}
        </Link>
        <SampleNote lang={lang} />
        <div className="grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:items-start">
          <div className="space-y-4">
            <p className="flex flex-wrap items-center gap-3 text-base">
              {bestTier ? (
                <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-semibold ${TIER_STYLE[bestTier].badge}`} data-testid="tier-chip">
                  <span aria-hidden>{TIER_STYLE[bestTier].icon}</span>{t.tiers[bestTier].label}
                </span>
              ) : null}
              <span className="inline-flex items-center gap-2 text-quiet"><KindIcon group={group} />{h.kinds[group]}</span>
            </p>
            <h1 id="org-title" className="font-heading text-4xl leading-tight sm:text-5xl xl:text-6xl" lang="en">{org.name}</h1>
            {org.altName && <p className="text-lg text-quiet">{t.alsoListed} <span lang="en">{org.altName}</span></p>}
            {org.altName && !doubt && matchedOnlyOnAltName(matches) && (
              <p className="max-w-2xl rounded-xl bg-amber-tint px-4 py-3 text-base text-amber-ink" data-testid="alt-name-note">{o.altNameUsed}</p>
            )}
            <p className="text-lg text-quiet" lang="en">{org.city}{org.county ? `, ${org.county}` : ""}</p>
          </div>
          <div className="space-y-4">
            <div className={`space-y-2 rounded-2xl p-6 ${doubt ? "bg-amber-tint" : "bg-green-tint"}`} data-testid="org-totals">
              {doubt ? (
                <div className="space-y-2 text-amber-ink" data-testid="match-warning">
                  <p className="font-heading text-2xl leading-snug sm:text-3xl">{doubt.title}</p>
                  <p className="text-lg">{doubt.body}</p>
                  <a href={STATE_SEARCH_URL} data-testid="warning-state-search" className="inline-flex min-h-11 items-center rounded text-lg font-semibold underline decoration-2 underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus">{a.stateSearch}</a>
                </div>
              ) : sure > 0 ? (
                <>
                  <p className="text-lg">{DATA_SOURCE === "sample" ? t.held.practice : t.held.live}</p>
                  <p className="font-heading text-5xl leading-none tabular-nums text-money sm:text-6xl">{formatDollars(sure, { cents: true })}</p>
                  <p className="text-lg">{t.held.tail}</p>
                  {started > 0 ? <p className="text-base font-semibold text-amber-ink" data-testid="org-claim-started">{o.claimStarted(formatDollars(started, { cents: true }))}</p> : null}
                </>
              ) : (
                <p className="text-lg" data-testid="org-no-cash">{action.noAmountCount > 0 ? `${a.noAmountTitle(action.noAmountCount)} ${a.noAmountBody}` : t.noStrong}</p>
              )}
              {likely > 0 && <p className="text-base text-quiet">{t.plusLikely(sure > 0, formatDollars(likely, { cents: true }))}</p>}
              <p className="text-base text-quiet">
                {DATA_SOURCE === "sample" ? t.fileDated.practice : t.fileDated.live} {formatDate(fileDate, lang)}.
              </p>
            </div>
            {ok ? null : <SavingsLine confirmedDollars={sure} lang={lang} orgId={org.ein} className="text-base" />}
            {!ok && action.state !== "none" && !doubt ? <ActionResult data={action} lang={lang} tone="green" headingId="org-action-title" /> : null}
            {sure > 0 && !ok ? (
              <p className="print:hidden text-base text-quiet" lang={lang}>
                <a href={lang === "es" ? "/es/extension" : "/extension"} data-testid="savings-ext-link" className="inline-flex min-h-11 items-center rounded font-semibold underline decoration-2 underline-offset-4 hover:text-money-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus">
                  {lang === "es" ? "Tener esto en ProPublica: Owed para Chrome" : "Get this on ProPublica: Owed for Chrome"}
                </a>
              </p>
            ) : null}
            {ok ? <p className="rounded-xl bg-amber-tint px-4 py-3 text-base text-amber-ink" data-testid="ok-note">Oklahoma&apos;s file, dated {formatDate(fileDate, lang)}. It does not say whether someone has already claimed this, so I say &ldquo;reported&rdquo;, not &ldquo;unclaimed right now&rdquo;. Check on <a href={OK_CLAIM_URL} className="font-semibold underline underline-offset-4">Oklahoma&apos;s official site</a>.</p> : null}
            <ShareButton lang={lang} />
          </div>
        </div>
      </section>

      {proof && !doubt ? (
        <div className="bleed bg-paper py-12"><ProofPanel org={org} property={proof.property} why={proof.match.why} lang={lang} /></div>
      ) : null}

      <section aria-labelledby="props-title" className="bleed space-y-8 bg-field py-12">
        <h2 id="props-title" className="font-heading text-3xl sm:text-4xl">{o.propertiesTitle(matches.length)}</h2>
        <MoreRecords hasMore={ordered.length > RECORDS_FIRST} showAllLabel={o.showAll(ordered.length)} showFewerLabel={o.showFewer}>
        {TIER_ORDER.map((tier) => {
          const list = matches.filter((m) => m.tier === tier);
          if (list.length === 0) return null;
          const allExtra = list.every((m) => (place.get(m) ?? 0) >= RECORDS_FIRST);
          return (
            <section key={tier} aria-labelledby={`tier-${tier}`} className={`space-y-4 ${allExtra ? EXTRA_RECORD : ""}`}>
              <div>
                <h3 id={`tier-${tier}`} className="text-2xl font-bold">{t.tiers[tier].title}</h3>
                <p className="max-w-2xl text-base text-quiet">{t.tiers[tier].note}</p>
              </div>
              <ul className="grid gap-4 lg:grid-cols-2">
                {list.map((m, i) => {
                  const p = byId.get(m.propertyId);
                  const at = place.get(m) ?? 0;
                  return p ? <PropertyCard key={m.propertyId} match={m} property={p} t={t} lang={lang} extra={at >= RECORDS_FIRST} firstExtra={at === RECORDS_FIRST} sameWhyAs={sameReasonsAs(list, i)} /> : null;
                })}
              </ul>
            </section>
          );
        })}
        </MoreRecords>
      </section>

      <section aria-labelledby={doubt ? "not-us-title" : "how-title"} className="bleed bg-white py-12">
        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-start">
          <div className="space-y-4">
            {doubt ? null : <h2 id="how-title" className="font-heading text-3xl sm:text-4xl">{t.howTitle}</h2>}
            {doubt ? null : <p className="max-w-xl text-lg">{ok ? "Claiming is free. You do it on Oklahoma's own unclaimed property site. Keep the property IDs shown above handy." : t.howBody}</p>}
            {ok ? (
              <a href={OK_CLAIM_URL} className="inline-flex min-h-14 items-center rounded-xl bg-money px-7 text-lg font-semibold text-white hover:bg-money-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus">Claim on Oklahoma&apos;s site (free)</a>
            ) : doubt ? null : (
              <Link href={t.claimHref} className="inline-flex min-h-14 items-center rounded-xl bg-money px-7 text-lg font-semibold text-white hover:bg-money-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus">
                {t.howButton}
              </Link>
            )}
            <p className="rounded-2xl bg-rose-tint p-5 text-lg font-semibold text-rose-ink" data-testid={lang === "es" ? "safety-line-es" : undefined}>{ok ? "Owed is not the State. Claiming is free on Oklahoma's official site. Never pay anyone to claim." : t.safetyLine}</p>
          </div>
          <div aria-labelledby="not-us-title" role="group" className={`space-y-3 p-5 ${CARD} bg-paper`}>
            <h2 id="not-us-title" className="text-2xl font-semibold">{t.notUsTitle}</h2>
            <p className="text-base text-quiet">{t.notUsBody}</p>
            <Suspense fallback={null}><NotUsCount ein={org.ein} lang={lang} /></Suspense>
            <NotUsButton ein={org.ein} lang={lang} />
          </div>
        </div>
      </section>

      {ok || doubt ? null : <div className="bleed bg-green-tint py-12"><TellGroup result={result} lang={lang} /></div>}

      <div className="bleed bg-paper py-12"><RelatedGroups rows={sameTown(result, ok)} town={org.city} lang={lang} orgBase={ok ? "/ok/org" : t.orgBase} /></div>

      {/* Phones: the way to claim stays in reach while reading the records. It stops at the end of the group page. */}
      {sure > 0 && !ok ? <div className="sticky bottom-0 z-30 -mx-4 bg-paper/95 px-4 py-3 shadow-[0_-4px_16px_rgb(28_36_32/.10)] md:hidden" data-testid="sticky-claim">
        <Link href={t.claimHref} className="flex min-h-14 w-full items-center justify-center rounded-xl bg-money px-5 text-lg font-semibold text-white hover:bg-money-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus">
          {o.stickyClaim}
        </Link>
      </div> : null}
    </div>
  );
}

interface PropertyCardProps {
  match: Match; property: Property; t: UiStrings; lang: Lang; extra: boolean; firstExtra: boolean;
  /** Property ID of an earlier record in the same list with the exact same reasons, or null. */
  sameWhyAs: string | null;
}

function PropertyCard({ match, property, t, lang, extra, firstExtra, sameWhyAs }: PropertyCardProps) {
  const o = ORG_STRINGS[lang];
  const tier = t.tiers[match.tier];
  const style = TIER_STYLE[match.tier];
  const claim = t.claim[property.claimState];
  const plain = plainType(property.type);
  const kind = typeName(property.type, lang);
  return (
    <li
      className={`space-y-3 p-5 ${CARD} ${extra ? EXTRA_RECORD : ""} focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus`}
      data-testid="property-card" tabIndex={firstExtra ? -1 : undefined} data-first-extra={firstExtra || undefined}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-heading text-3xl tabular-nums">
          {property.amount === null ? t.noAmount : formatDollars(property.amount, { cents: true })}
        </p>
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[15px] font-semibold ${style.badge}`}><span aria-hidden>{style.icon}</span>{tier.label}</span>
      </div>
      {property.amount === null && <p className="text-base text-quiet">{t.notCash(kind.text)}</p>}
      <dl className="grid grid-cols-1 gap-x-6 gap-y-1 text-base sm:grid-cols-[auto_1fr] sm:gap-y-2">
        <dt className="font-semibold text-quiet">{t.kind}</dt>
        <dd><span lang={kind.lang}>{kind.text}</span>{plain !== property.type ? <span className="text-quiet"> ({o.stateCode}: <span lang="en">{property.type.split(/\s*[:-]\s*/)[0]}</span>)</span> : null}</dd>
        <dt className="font-semibold text-quiet">{t.reportedBy}</dt><dd lang="en">{property.holder}</dd>
        {/* The State's file leaves this blank on most records; an empty row on every card is just noise. */}
        {property.reportedOn ? <><dt className="font-semibold text-quiet">{t.reportedOn}</dt><dd>{formatDate(property.reportedOn, lang)}</dd></> : null}
        <dt className="font-semibold text-quiet">{t.recordName}</dt><dd lang="en">{property.ownerName}</dd>
        <dt className="font-semibold text-quiet">{DATA_SOURCE === "sample" ? t.propertyId.practice : t.propertyId.live}</dt>
        <dd className="tabular-nums">{property.id}</dd>
      </dl>
      {claim && <p className="rounded-lg bg-amber-tint px-3 py-2 text-amber-ink">{claim}</p>}
      {sameWhyAs ? (
        <p className="rounded-xl bg-field px-4 py-3 text-base text-quiet" data-testid="same-why">{o.sameWhyAs(sameWhyAs)}</p>
      ) : (
        <div className="rounded-xl bg-field p-4">
          <h4 className="text-base font-bold">{match.tier === "cant_tell" ? t.whyCant : t.whyOther}</h4>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-base">
            {match.why.map((w) => plainWhy(w, lang)).map((w) => <li key={w.text} lang={w.lang}>{w.text}</li>)}
          </ul>
        </div>
      )}
    </li>
  );
}
