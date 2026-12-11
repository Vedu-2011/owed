import Link from "next/link";
import { formatDollars } from "@/lib/ui/money";
import { MAP_COUNTIES, MAP_VIEWBOX, SHADE_FILLS, biggestFirst, shadeStep, type Place } from "./data";

/** California counties shaded by Confirmed $. The map is for looking; the table under it has the same numbers. */
export function CountyMap({ counties }: { counties: readonly Place[] }) {
  const bySlug = new Map(counties.map((c) => [c.slug, c]));
  const max = Math.max(0, ...counties.map((c) => c.confirmedDollars));
  return (
    <figure className="space-y-3">
      <svg viewBox={MAP_VIEWBOX} className="mx-auto h-auto w-full max-w-sm" aria-hidden="true" data-testid="county-map">
        {MAP_COUNTIES.map((c) => {
          const place = bySlug.get(c.slug);
          const fill = SHADE_FILLS[shadeStep(place?.confirmedDollars ?? 0, max)];
          const shape = <path d={c.d} fill={fill} stroke="#FFFFFF" strokeWidth={1} data-county={c.slug}><title>{`${c.name} County: ${formatDollars(place?.confirmedDollars ?? 0)}`}</title></path>;
          return place ? <Link key={c.slug} href={`/place/${c.slug}`} tabIndex={-1}>{shape}</Link> : <g key={c.slug}>{shape}</g>;
        })}
      </svg>
      <figcaption className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-base text-[#55605A]">
        <span>Less</span>
        {SHADE_FILLS.map((fill, i) => (
          <span key={fill} className="inline-flex items-center gap-1.5">
            <span className="inline-block size-5 rounded" style={{ background: fill }} aria-hidden="true" />
            {i === 0 ? "none" : ""}
          </span>
        ))}
        <span>More money</span>
      </figcaption>
    </figure>
  );
}

/** The plain version of the map and of any list of places: a real table, in order of money. */
export function PlaceTable({ places, caption, nameHeading = "Place" }: { places: readonly Place[]; caption: string; nameHeading?: string }) {
  return (
    <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
      <table className="w-full text-left text-lg">
        <caption className="px-5 pt-5 text-left text-xl font-semibold">{caption}</caption>
        <thead>
          <tr className="bg-[#F1EEE6] text-base">
            <th scope="col" className="px-5 py-3">{nameHeading}</th>
            <th scope="col" className="px-5 py-3 text-right">Confirmed matches</th>
            <th scope="col" className="px-5 py-3 text-right">Groups</th>
          </tr>
        </thead>
        <tbody>
          {biggestFirst(places).map((p, i) => (
            <tr key={p.slug} className={i % 2 ? "bg-[#FBF8F2]" : ""}>
              <th scope="row" className="px-5 py-3 font-semibold">
                <Link href={`/place/${p.slug}`} className="inline-flex min-h-11 items-center text-[#0E5A3A] underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#B45309]">{p.name}</Link>
              </th>
              <td className="px-5 py-3 text-right font-semibold tabular-nums">{formatDollars(p.confirmedDollars)}</td>
              <td className="px-5 py-3 text-right tabular-nums">{p.confirmedOrgCount}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
