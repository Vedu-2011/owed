import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LangBar } from "@/components/home/LangBar";
import { NotUsButton } from "@/components/org/NotUs";
import { NotUsCount } from "@/components/org/NotUsCount";
import { SampleNote } from "@/components/sample-note";
import type { Match, Property, Tier } from "@/lib/schema";
import { DATA_SOURCE, readIndex, readOrg } from "@/lib/ui/data";
import { formatDate, formatDollars, tierTotal } from "@/lib/ui/money";
import { UI_STRINGS, type Lang, type UiStrings } from "@/lib/ui/strings";

const TIER_ORDER: Tier[] = ["confirmed", "likely", "cant_tell"];
const TIER_STYLE: Record<Tier, { badge: string; icon: string }> = {
  confirmed: { badge: "bg-green-tint text-green-ink", icon: "✓" },
  likely: { badge: "bg-amber-tint text-amber-ink", icon: "≈" },
  cant_tell: { badge: "bg-gray-tint text-gray-ink", icon: "?" },
};

export function OrgView({ ein, lang }: { ein: string; lang: Lang }) {
  const t = UI_STRINGS[lang];
  const result = readOrg(ein);
  if (!result) notFound();

  const { org, properties, matches, fileDate } = result;
  const byId = new Map(properties.map((p) => [p.id, p]));
  const sure = tierTotal(result, "confirmed");
  const likely = tierTotal(result, "likely");

  return (
    <div lang={lang} className="space-y-8">
      <LangBar lang={lang} path={`${t.orgBase}/${org.ein}`} />
      <Link href={t.home} className="inline-block rounded text-money underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-focus">
        {t.back}
      </Link>
      <SampleNote lang={lang} />
      <section className="space-y-3">
        <h1 className="text-3xl leading-tight sm:text-5xl" lang="en">{org.name}</h1>
        {org.altName && <p className="text-lg text-quiet">{t.alsoListed} <span lang="en">{org.altName}</span></p>}
        <p className="text-lg text-quiet" lang="en">{org.city}{org.county ? `, ${org.county}` : ""}</p>
        <div className="rounded-2xl bg-green-tint p-5" data-testid="org-totals">
          {sure > 0 ? (
            <>
              <p className="text-lg">{DATA_SOURCE === "sample" ? t.held.practice : t.held.live}</p>
              <p className="text-4xl font-semibold tabular-nums text-money font-heading sm:text-5xl">{formatDollars(sure, { cents: true })}</p>
              <p className="text-lg">{t.held.tail}</p>
            </>
          ) : (
            <p className="text-lg">{t.noStrong}</p>
          )}
          {likely > 0 && <p className="mt-2 text-base text-quiet">{t.plusLikely(sure > 0, formatDollars(likely, { cents: true }))}</p>}
        </div>
        <p className="text-base text-quiet">
          {DATA_SOURCE === "sample" ? t.fileDated.practice : t.fileDated.live} {formatDate(fileDate, lang)}.
        </p>
      </section>

      {TIER_ORDER.map((tier) => {
        const list = matches.filter((m) => m.tier === tier);
        if (list.length === 0) return null;
        return (
          <section key={tier} aria-labelledby={`tier-${tier}`} className="space-y-4">
            <div>
              <h2 id={`tier-${tier}`} className="text-2xl font-bold">{t.tiers[tier].title}</h2>
              <p className="text-base text-quiet">{t.tiers[tier].note}</p>
            </div>
            <ul className="space-y-4">
              {list.map((m) => {
                const p = byId.get(m.propertyId);
                return p ? <PropertyCard key={m.propertyId} match={m} property={p} t={t} lang={lang} /> : null;
              })}
            </ul>
          </section>
        );
      })}

      <section aria-labelledby="not-us-title" className="space-y-3 rounded-2xl bg-white p-5 shadow-[0_1px_2px_rgb(28_36_32/.06),0_4px_16px_rgb(28_36_32/.06)]">
        <h2 id="not-us-title" className="text-2xl">{t.notUsTitle}</h2>
        <p className="text-base text-quiet">{t.notUsBody}</p>
        <Suspense fallback={null}><NotUsCount ein={org.ein} lang={lang} /></Suspense>
        <NotUsButton ein={org.ein} lang={lang} />
      </section>

      <section className="space-y-3 rounded-2xl bg-white p-5 shadow-[0_1px_2px_rgb(28_36_32/.06),0_4px_16px_rgb(28_36_32/.06)]">
        <h2 className="text-2xl font-bold">{t.howTitle}</h2>
        <p className="text-lg">{t.howBody}</p>
        <Link href={t.claimHref} className="inline-flex min-h-12 items-center rounded-xl bg-money px-6 text-lg font-semibold text-white hover:bg-money-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus">
          {t.howButton}
        </Link>
      </section>
    </div>
  );
}

function PropertyCard({ match, property, t, lang }: { match: Match; property: Property; t: UiStrings; lang: Lang }) {
  const tier = t.tiers[match.tier];
  const style = TIER_STYLE[match.tier];
  const claim = t.claim[property.claimState];
  return (
    <li className="space-y-3 rounded-2xl bg-white p-5 shadow-[0_1px_2px_rgb(28_36_32/.06),0_4px_16px_rgb(28_36_32/.06)]" data-testid="property-card">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-2xl font-semibold tabular-nums">
          {property.amount === null ? t.noAmount : formatDollars(property.amount, { cents: true })}
        </p>
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[15px] font-semibold ${style.badge}`}><span aria-hidden>{style.icon}</span>{tier.label}</span>
      </div>
      {property.amount === null && <p className="text-base text-quiet">{t.notCash(property.type)}</p>}
      <dl className="grid grid-cols-1 gap-x-6 gap-y-2 text-base sm:grid-cols-[auto_1fr]">
        <dt className="font-semibold text-quiet">{t.kind}</dt><dd lang="en">{property.type}</dd>
        <dt className="font-semibold text-quiet">{t.reportedBy}</dt><dd lang="en">{property.holder}</dd>
        <dt className="font-semibold text-quiet">{t.reportedOn}</dt><dd>{property.reportedOn ? formatDate(property.reportedOn, lang) : t.notGiven}</dd>
        <dt className="font-semibold text-quiet">{t.recordName}</dt><dd lang="en">{property.ownerName}</dd>
        <dt className="font-semibold text-quiet">{DATA_SOURCE === "sample" ? t.propertyId.practice : t.propertyId.live}</dt>
        <dd className="font-mono">{property.id}</dd>
      </dl>
      {claim && <p className="rounded-lg bg-amber-tint px-3 py-2 text-amber-ink">{claim}</p>}
      <div className="rounded-xl bg-field p-4">
        <h3 className="text-base font-bold">{match.tier === "cant_tell" ? t.whyCant : t.whyOther}</h3>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-base">
          {match.why.map((w) => <li key={w} lang="en">{w}</li>)}
        </ul>
      </div>
    </li>
  );
}
