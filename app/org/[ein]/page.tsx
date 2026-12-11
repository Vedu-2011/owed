import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { NotUsButton } from "@/components/org/NotUs";
import { NotUsCount } from "@/components/org/NotUsCount";
import { SampleNote } from "@/components/sample-note";
import type { Match, Property, Tier } from "@/lib/schema";
import { DATA_SOURCE, readIndex, readOrg } from "@/lib/ui/data";
import { formatDate, formatDollars, tierTotal } from "@/lib/ui/money";

export async function generateStaticParams() {
  return readIndex().orgs.map((o) => ({ ein: o.ein }));
}

export async function generateMetadata({ params }: PageProps<"/org/[ein]">): Promise<Metadata> {
  const { ein } = await params;
  const r = readOrg(ein);
  return { title: r ? r.org.name : "Not found" };
}

const TIER_ORDER: Tier[] = ["confirmed", "likely", "cant_tell"];
const TIER_TEXT: Record<Tier, { label: string; title: string; note: string; badge: string; icon: string }> = {
  confirmed: {
    label: "Strong match", title: "The records match this group",
    note: "The name and the address agree. The State Controller still checks every claim and decides.",
    badge: "bg-green-tint text-green-ink", icon: "✓",
  },
  likely: {
    label: "Likely match", title: "Probably yours",
    note: "Very close, but not proven. Check the details before you claim.", badge: "bg-amber-tint text-amber-ink", icon: "≈",
  },
  cant_tell: {
    label: "Possible — check it yourself", title: "Maybe yours — we can't tell",
    note: "We can't tell if this is your group. Look it up yourself on the State Controller's site.", badge: "bg-gray-tint text-gray-ink", icon: "?",
  },
};

const CLAIM_TEXT: Record<Property["claimState"], string | null> = {
  none: null, unknown: null, pending: "Someone has already started a claim for this.", paid: "This has already been paid out.",
};

export default async function OrgPage({ params }: PageProps<"/org/[ein]">) {
  const { ein } = await params;
  const result = readOrg(ein);
  if (!result) notFound();

  const { org, properties, matches, fileDate } = result;
  const byId = new Map(properties.map((p) => [p.id, p]));
  const sure = tierTotal(result, "confirmed");
  const likely = tierTotal(result, "likely");

  return (
    <div className="space-y-8">
      <Link href="/" className="inline-block rounded text-money underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-focus">
        ← Search again
      </Link>
      <SampleNote />
      <section className="space-y-3">
        <h1 className="text-3xl leading-tight sm:text-5xl">{org.name}</h1>
        {org.altName && <p className="text-lg text-quiet">Also listed as {org.altName}</p>}
        <p className="text-lg text-quiet">{org.city}{org.county ? `, ${org.county}` : ""}</p>
        <div className="rounded-2xl bg-green-tint p-5" data-testid="org-totals">
          {sure > 0 ? (
            <>
              <p className="text-lg">{DATA_SOURCE === "sample" ? "Practice amount held" : "California is holding"}</p>
              <p className="text-4xl font-semibold tabular-nums text-money font-heading sm:text-5xl">{formatDollars(sure, { cents: true })}</p>
              <p className="text-lg">for this group, in our strongest matches.</p>
            </>
          ) : (
            <p className="text-lg">No strong match is still held for this group. Look at the other matches below.</p>
          )}
          {likely > 0 && <p className="mt-2 text-base text-quiet">{sure > 0 ? "Plus" : "There is"} {formatDollars(likely, { cents: true })} that is likely theirs.</p>}
        </div>
        <p className="text-base text-quiet">
          {DATA_SOURCE === "sample" ? "Practice file dated" : "From the State Controller's file dated"} {formatDate(fileDate)}.
        </p>
      </section>

      {TIER_ORDER.map((tier) => {
        const list = matches.filter((m) => m.tier === tier);
        if (list.length === 0) return null;
        return (
          <section key={tier} aria-labelledby={`tier-${tier}`} className="space-y-4">
            <div>
              <h2 id={`tier-${tier}`} className="text-2xl font-bold">{TIER_TEXT[tier].title}</h2>
              <p className="text-base text-quiet">{TIER_TEXT[tier].note}</p>
            </div>
            <ul className="space-y-4">
              {list.map((m) => {
                const p = byId.get(m.propertyId);
                return p ? <PropertyCard key={m.propertyId} match={m} property={p} /> : null;
              })}
            </ul>
          </section>
        );
      })}

      <section aria-labelledby="not-us-title" className="space-y-3 rounded-2xl bg-white p-5 shadow-[0_1px_2px_rgb(28_36_32/.06),0_4px_16px_rgb(28_36_32/.06)]">
        <h2 id="not-us-title" className="text-2xl">Is this not your group?</h2>
        <p className="text-base text-quiet">If these matches are about a different group, tell us. We only keep a count.</p>
        <Suspense fallback={null}><NotUsCount ein={org.ein} /></Suspense>
        <NotUsButton ein={org.ein} />
      </section>

      <section className="space-y-3 rounded-2xl bg-white p-5 shadow-[0_1px_2px_rgb(28_36_32/.06),0_4px_16px_rgb(28_36_32/.06)]">
        <h2 className="text-2xl font-bold">How to get this money</h2>
        <p className="text-lg">
          Claiming is free. You do it on ClaimIt, the State Controller&apos;s own website. Keep the property IDs shown
          above handy. We show you each step.
        </p>
        <Link href="/claim" className="inline-flex min-h-12 items-center rounded-xl bg-money px-6 text-lg font-semibold text-white hover:bg-money-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus">
          See the 3 steps to claim
        </Link>
      </section>
    </div>
  );
}

function PropertyCard({ match, property }: { match: Match; property: Property }) {
  const t = TIER_TEXT[match.tier];
  const claim = CLAIM_TEXT[property.claimState];
  return (
    <li className="space-y-3 rounded-2xl bg-white p-5 shadow-[0_1px_2px_rgb(28_36_32/.06),0_4px_16px_rgb(28_36_32/.06)]" data-testid="property-card">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-2xl font-semibold tabular-nums">
          {property.amount === null ? "No dollar amount" : formatDollars(property.amount, { cents: true })}
        </p>
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[15px] font-semibold ${t.badge}`}><span aria-hidden>{t.icon}</span>{t.label}</span>
      </div>
      {property.amount === null && <p className="text-base text-quiet">This is {property.type.toLowerCase()}, not cash.</p>}
      <dl className="grid grid-cols-1 gap-x-6 gap-y-2 text-base sm:grid-cols-[auto_1fr]">
        <dt className="font-semibold text-quiet">Kind</dt><dd>{property.type}</dd>
        <dt className="font-semibold text-quiet">Reported by</dt><dd>{property.holder}</dd>
        <dt className="font-semibold text-quiet">Reported on</dt><dd>{property.reportedOn ? formatDate(property.reportedOn) : "Not given"}</dd>
        <dt className="font-semibold text-quiet">Name on the state&apos;s record</dt><dd>{property.ownerName}</dd>
        <dt className="font-semibold text-quiet">{DATA_SOURCE === "sample" ? "Property ID (made up)" : "State's property ID"}</dt>
        <dd className="font-mono">{property.id}</dd>
      </dl>
      {claim && <p className="rounded-lg bg-amber-tint px-3 py-2 text-amber-ink">{claim}</p>}
      <div className="rounded-xl bg-field p-4">
        <h3 className="text-base font-bold">{match.tier === "cant_tell" ? "What we found" : "Why we think this is you"}</h3>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-base">
          {match.why.map((w) => <li key={w}>{w}</li>)}
        </ul>
      </div>
    </li>
  );
}
