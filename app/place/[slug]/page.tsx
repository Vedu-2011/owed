import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PlaceTable } from "@/components/place/MapAndTable";
import { biggestFirst, readPlaces, slugify } from "@/components/place/data";
import { SampleNote } from "@/components/sample-note";
import { readAllOrgs } from "@/lib/ui/data";
import { formatDate, formatDollars, tierTotal } from "@/lib/ui/money";

export async function generateStaticParams() {
  return readPlaces().places.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/place/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const place = readPlaces().places.find((p) => p.slug === slug);
  return { title: place ? place.name : "Not found" };
}

export default async function PlacePage({ params }: PageProps<"/place/[slug]">) {
  const { slug } = await params;
  const { fileDate, places } = readPlaces();
  const place = places.find((p) => p.slug === slug);
  if (!place) notFound();

  const towns = place.kind === "county" ? places.filter((p) => p.kind === "town" && p.county === place.name) : [];
  const countyPlace = place.kind === "town" ? places.find((p) => p.kind === "county" && p.name === place.county) : undefined;
  const groups = readAllOrgs()
    .filter((r) => (place.kind === "town" ? slugify(r.org.city) === place.slug : r.org.county && `${slugify(r.org.county.replace(/ county$/i, ""))}-county` === place.slug))
    .map((r) => ({ r, dollars: tierTotal(r, "confirmed") }))
    .filter((g) => g.dollars > 0)
    .sort((a, b) => b.dollars - a.dollars || a.r.org.name.localeCompare(b.r.org.name));

  return (
    <div className="space-y-10">
      <section className="space-y-4">
        <SampleNote />
        <p><Link href="/places" className="text-lg text-[#0E5A3A] underline underline-offset-4">All places</Link></p>
        <h1 className="text-3xl font-bold leading-tight sm:text-5xl">{place.name}</h1>
        <p className="text-2xl font-semibold" data-testid="place-total">
          <span className="tabular-nums text-[#0E5A3A]">{formatDollars(place.confirmedDollars)}</span> in confirmed matches
          {place.confirmedOrgCount > 0 ? <> for {place.confirmedOrgCount} {place.confirmedOrgCount === 1 ? "group" : "groups"}</> : null}
        </p>
        <p className="max-w-prose text-lg">
          From the State Controller&apos;s file dated {formatDate(fileDate)}. Owed only counts Confirmed matches.
          {place.likelyOrgCount > 0 ? ` ${place.likelyOrgCount} more ${place.likelyOrgCount === 1 ? "group has" : "groups have"} a likely match that is not counted.` : ""}
        </p>
        {countyPlace && <p className="text-lg">This town is in <Link href={`/place/${countyPlace.slug}`} className="text-[#0E5A3A] underline underline-offset-4">{countyPlace.name}</Link>.</p>}
        <p className="max-w-prose text-lg">Owed is not the State. Claiming is free on the State Controller&apos;s site. Never pay anyone to claim.</p>
      </section>

      {groups.length > 0 && (
        <section aria-labelledby="groups-title" className="space-y-4">
          <h2 id="groups-title" className="text-2xl font-bold">Groups with confirmed matches here</h2>
          <ul className="space-y-3">
            {groups.map(({ r, dollars }) => (
              <li key={r.org.ein} className="flex items-baseline justify-between gap-4 rounded-2xl bg-white p-5 shadow-sm">
                <Link href={`/org/${r.org.ein}`} className="text-xl font-semibold text-[#0E5A3A] underline underline-offset-4">{r.org.name}</Link>
                <span className="font-semibold tabular-nums">{formatDollars(dollars)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {towns.length > 0 && (
        <section aria-labelledby="towns-title" className="space-y-4">
          <h2 id="towns-title" className="text-2xl font-bold">Towns in this county</h2>
          <PlaceTable places={biggestFirst(towns)} caption={`Confirmed matches by town in ${place.name}`} nameHeading="Town" />
        </section>
      )}
      {groups.length === 0 && towns.length === 0 && (
        <p className="max-w-prose text-lg">No confirmed matches to list for this place yet. Try searching for your group by name on the <Link href="/" className="text-[#0E5A3A] underline underline-offset-4">home page</Link>.</p>
      )}
    </div>
  );
}
