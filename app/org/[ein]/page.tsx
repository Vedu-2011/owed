import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SampleNote } from "@/components/sample-note";
import type { Match, Property, Tier } from "@/lib/schema";
import { DATA_SOURCE, readIndex, readOrg } from "@/lib/ui/data";
import { CLAIMIT_URL } from "@/lib/ui/links";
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
const TIER_TEXT: Record<Tier, { label: string; title: string; note: string; badge: string }> = {
  confirmed: {
    label: "Strong match", title: "The records match this group",
    note: "The name and the address agree. The State Controller still checks every claim and decides.",
    badge: "bg-emerald-100 text-emerald-900",
  },
  likely: {
    label: "Likely match", title: "Probably yours",
    note: "Very close, but not proven. Check the details before you claim.", badge: "bg-sky-100 text-sky-950",
  },
  cant_tell: {
    label: "Possible — check it yourself", title: "Maybe yours — we can't tell",
    note: "We can't tell if this is your group. Look it up yourself on the State Controller's site.", badge: "bg-stone-200 text-stone-900",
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
      <Link href="/" className="inline-block rounded text-emerald-800 underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-emerald-700">
        ← Search again
      </Link>
      <SampleNote />
      <section className="space-y-3">
        <h1 className="text-3xl font-bold leading-tight sm:text-4xl">{org.name}</h1>
        {org.altName && <p className="text-lg text-stone-700">Also listed as {org.altName}</p>}
        <p className="text-lg text-stone-700">{org.city}{org.county ? `, ${org.county}` : ""}</p>
        <div className="rounded-2xl bg-emerald-50 p-5" data-testid="org-totals">
          {sure > 0 ? (
            <>
              <p className="text-lg">{DATA_SOURCE === "sample" ? "Practice amount held" : "California is holding"}</p>
              <p className="text-4xl font-bold text-emerald-800">{formatDollars(sure, { cents: true })}</p>
              <p className="text-lg">for this group, in our strongest matches.</p>
            </>
          ) : (
            <p className="text-lg">We have no strong matches for this group. Look at the possible ones below.</p>
          )}
          {likely > 0 && <p className="mt-2 text-base text-stone-700">{sure > 0 ? "Plus" : "There is"} {formatDollars(likely, { cents: true })} that is likely theirs.</p>}
        </div>
        <p className="text-base text-stone-700">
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
              <p className="text-base text-stone-700">{TIER_TEXT[tier].note}</p>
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

      <section className="space-y-3 rounded-2xl bg-white p-5 shadow-sm">
        <h2 className="text-2xl font-bold">How to get this money</h2>
        <p className="text-lg">
          Claiming is free. You do it on ClaimIt, the State Controller&apos;s own website. Search for your group&apos;s name
          there, pick the property IDs shown above, and file the claim.
        </p>
        <a href={CLAIMIT_URL} className="inline-flex min-h-12 items-center rounded-xl bg-emerald-800 px-6 text-lg font-semibold text-white hover:bg-emerald-900 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-emerald-700">
          Claim it free on ClaimIt
        </a>
      </section>
    </div>
  );
}

function PropertyCard({ match, property }: { match: Match; property: Property }) {
  const t = TIER_TEXT[match.tier];
  const claim = CLAIM_TEXT[property.claimState];
  return (
    <li className="space-y-3 rounded-2xl bg-white p-5 shadow-sm" data-testid="property-card">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-2xl font-bold">
          {property.amount === null ? "No dollar amount" : formatDollars(property.amount, { cents: true })}
        </p>
        <span className={`rounded-lg px-3 py-1 text-sm font-semibold ${t.badge}`}>{t.label}</span>
      </div>
      {property.amount === null && <p className="text-base text-stone-700">This is {property.type.toLowerCase()}, not cash.</p>}
      <dl className="grid grid-cols-1 gap-x-6 gap-y-2 text-base sm:grid-cols-[auto_1fr]">
        <dt className="font-semibold text-stone-700">Kind</dt><dd>{property.type}</dd>
        <dt className="font-semibold text-stone-700">Reported by</dt><dd>{property.holder}</dd>
        <dt className="font-semibold text-stone-700">Reported on</dt><dd>{property.reportedOn ? formatDate(property.reportedOn) : "Not given"}</dd>
        <dt className="font-semibold text-stone-700">Name on the state&apos;s record</dt><dd>{property.ownerName}</dd>
        <dt className="font-semibold text-stone-700">{DATA_SOURCE === "sample" ? "Property ID (made up)" : "State's property ID"}</dt>
        <dd className="font-mono">{property.id}</dd>
      </dl>
      {claim && <p className="rounded-lg bg-amber-100 px-3 py-2 text-amber-950">{claim}</p>}
      <div className="rounded-xl bg-stone-100 p-4">
        <h3 className="text-base font-bold">{match.tier === "cant_tell" ? "What we found" : "Why we think this is you"}</h3>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-base">
          {match.why.map((w) => <li key={w}>{w}</li>)}
        </ul>
      </div>
    </li>
  );
}
