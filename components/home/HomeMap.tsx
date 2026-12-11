"use client";
// California counties shaded by Confirmed $. Point at a county (or tap it once) to see its total; click, or tap a
// second time, to open its page. The picture is hidden from screen readers: the top-county list beside it and the
// /places table carry the same numbers as plain links.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import countyMap from "@/components/place/ca-counties.json";
import { HOME_STRINGS } from "@/lib/ui/home-strings";
import { formatDollars } from "@/lib/ui/money";

export interface MapCounty { slug: string; name: string; dollars: number; orgCount: number; fill: string; href: string | null }

interface HomeMapProps { counties: readonly MapCounty[]; legend: readonly string[]; lang: "en" | "es" }

export function HomeMap({ counties, legend, lang }: HomeMapProps) {
  const h = HOME_STRINGS[lang];
  const router = useRouter();
  const bySlug = new Map(counties.map((c) => [c.slug, c]));
  const [picked, setPicked] = useState<string | null>(null);
  const shown = picked ? bySlug.get(picked) ?? null : null;

  function onTap(slug: string, pointerType: string) {
    const c = bySlug.get(slug);
    if (!c) return;
    // Mouse: open right away. Touch or pen: first tap shows the total, second tap opens.
    if (c.href && (pointerType === "mouse" || picked === slug)) router.push(c.href);
    else setPicked(slug);
  }

  return (
    <figure className="space-y-4">
      <div className="relative">
        <svg viewBox={countyMap.viewBox} className="mx-auto h-auto w-full max-w-md" aria-hidden="true" data-testid="county-map">
          {countyMap.counties.map((shape) => {
            const c = bySlug.get(shape.slug);
            const active = picked === shape.slug;
            return (
              <path
                key={shape.slug} d={shape.d} data-county={shape.slug}
                fill={c?.fill ?? legend[0]} stroke={active ? "#B45309" : "#FFFFFF"} strokeWidth={active ? 3 : 1}
                className={c?.href ? "cursor-pointer" : undefined}
                onPointerEnter={(e) => { if (e.pointerType === "mouse") setPicked(shape.slug); }}
                onPointerUp={(e) => onTap(shape.slug, e.pointerType)}
              />
            );
          })}
        </svg>
      </div>
      <div className="min-h-24 rounded-xl bg-white p-4 shadow-[0_1px_2px_rgb(28_36_32/.06),0_4px_16px_rgb(28_36_32/.06)]" aria-live="polite">
        {shown ? (
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-lg font-semibold">{shown.name}</p>
              <p className="text-base text-quiet">
                {shown.orgCount > 0 ? h.mapGroups(shown.orgCount) : h.mapNone}
              </p>
            </div>
            <div className="text-right">
              <p className="font-heading text-3xl tabular-nums text-money">{formatDollars(shown.dollars)}</p>
              {shown.href ? (
                <Link href={shown.href} className="inline-flex min-h-12 items-center font-semibold text-money underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-focus">
                  {h.mapOpen(shown.name)}
                </Link>
              ) : null}
            </div>
          </div>
        ) : (
          <p className="text-base text-quiet">{h.mapPick}</p>
        )}
      </div>
      <figcaption className="flex flex-wrap items-center gap-x-4 gap-y-2 text-base text-quiet">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block size-5 rounded" style={{ background: legend[0] }} aria-hidden="true" />
          {lang === "es" ? "Nada" : "None"}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span>{lang === "es" ? "Menos" : "Less"}</span>
          {legend.slice(1).map((fill) => (
            <span key={fill} className="inline-block size-5 rounded" style={{ background: fill }} aria-hidden="true" />
          ))}
          <span>{lang === "es" ? "Más dinero" : "More money"}</span>
        </span>
      </figcaption>
    </figure>
  );
}
