import type { Metadata } from "next";
import { CountyMap, PlaceTable } from "@/components/place/MapAndTable";
import { readLeftOutNoCounty, readPlaces } from "@/components/place/data";
import { SampleNote } from "@/components/sample-note";
import { formatDate, formatDollars } from "@/lib/ui/money";

export const metadata: Metadata = { title: "Money by town and county", description: "Money the State of California is holding for nonprofits, listed by town and county." };

export default function PlacesPage() {
  const { fileDate, places } = readPlaces();
  const counties = places.filter((p) => p.kind === "county");
  const towns = places.filter((p) => p.kind === "town");
  const leftOut = readLeftOutNoCounty();
  const total = counties.reduce((sum, c) => sum + c.confirmedDollars, 0);
  return (
    <div className="space-y-10">
      <section className="space-y-4">
        <SampleNote />
        <h1 className="text-3xl font-bold leading-tight sm:text-5xl">Where is the money?</h1>
        <p className="max-w-prose text-lg">
          Confirmed matches add up to <strong className="tabular-nums text-[#0E5A3A]">{formatDollars(total)}</strong> across
          California counties, from the State Controller&apos;s file dated {formatDate(fileDate)}. Darker counties hold more.
        </p>
        {leftOut.groups > 0 ? (
          <p className="max-w-prose text-lg" data-testid="places-no-county">
            Why this is less than the home page total: {leftOut.groups} {leftOut.groups === 1 ? "group" : "groups"} with {formatDollars(leftOut.dollars)} have
            no county on their IRS record, so they are not on the map or in the table. They are still counted on the home page.
          </p>
        ) : null}
        <p className="max-w-prose text-lg">Owed is not the State. Claiming is free on the State Controller&apos;s site. Never pay anyone to claim.</p>
      </section>
      <section aria-labelledby="map-title" className="space-y-4 rounded-2xl bg-white p-5 shadow-sm sm:p-6">
        <h2 id="map-title" className="text-2xl font-bold">Map of California counties</h2>
        <CountyMap counties={counties} />
        <p className="text-base text-[#55605A]">The map is for looking. The table below has the same numbers, with links.</p>
      </section>
      <section aria-labelledby="counties-title" className="space-y-4">
        <h2 id="counties-title" className="text-2xl font-bold">Counties, biggest first</h2>
        <PlaceTable places={counties} caption="Confirmed matches by county" nameHeading="County" />
      </section>
      <section aria-labelledby="towns-title" className="space-y-4">
        <h2 id="towns-title" className="text-2xl font-bold">Towns, biggest first</h2>
        <PlaceTable places={towns} caption="Confirmed matches by town" nameHeading="Town" />
      </section>
    </div>
  );
}
