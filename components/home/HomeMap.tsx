"use client";
// California counties shaded by Confirmed $, with the top-county list beside it. The box under the map starts on the
// county with the most money. Point at a county (or tap it once) to see its total; click, or tap a second time, to open
// its page. Moving keyboard focus (Tab, or the arrow keys) through the list shows each county on the map too.
// The picture itself is hidden from screen readers: the list and the /places table carry the same numbers as links.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type KeyboardEvent } from "react";
import countyMap from "@/components/place/ca-counties.json";
import type { CountyTotal } from "@/lib/ui/home-data";
import { HOME_STRINGS } from "@/lib/ui/home-strings";
import { formatDollars } from "@/lib/ui/money";

export interface MapCounty { slug: string; name: string; dollars: number; orgCount: number; fill: string; href: string | null }

interface HomeMapProps {
  counties: readonly MapCounty[];
  /** The top counties for the list, biggest first. */
  top: readonly CountyTotal[];
  legend: readonly string[];
  lang: "en" | "es";
}

const SOFT = "shadow-[0_1px_2px_rgb(28_36_32/.06),0_4px_16px_rgb(28_36_32/.06)]";

export function HomeMap({ counties, top, legend, lang }: HomeMapProps) {
  const h = HOME_STRINGS[lang];
  const router = useRouter();
  const bySlug = new Map(counties.map((c) => [c.slug, c]));
  const topSlug = top[0]?.slug ?? null;
  const [picked, setPicked] = useState<string | null>(null);
  const activeSlug = picked ?? topSlug;
  // A county in the list may have no shape on the map (made-up sample counties); the box still shows its numbers.
  const fromList = (slug: string): MapCounty | null => {
    const t = top.find((c) => c.slug === slug);
    return t ? { slug: t.slug, name: t.name, dollars: t.dollars, orgCount: t.orgCount, fill: legend[0] ?? "", href: null } : null;
  };
  const shown = activeSlug ? bySlug.get(activeSlug) ?? fromList(activeSlug) : null;
  const listRef = useRef<HTMLOListElement>(null);

  function onTap(slug: string, pointerType: string) {
    const c = bySlug.get(slug);
    if (!c) return;
    // Mouse: open right away. Touch or pen: first tap shows the total, second tap opens.
    if (c.href && (pointerType === "mouse" || picked === slug)) router.push(c.href);
    else setPicked(slug);
  }

  function onListKey(e: KeyboardEvent<HTMLOListElement>) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const items = [...(listRef.current?.querySelectorAll<HTMLElement>("[data-county-item]") ?? [])];
    const at = items.indexOf(document.activeElement as HTMLElement);
    if (at < 0) return;
    e.preventDefault();
    items[(at + (e.key === "ArrowDown" ? 1 : items.length - 1)) % items.length]?.focus();
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:items-start">
      <figure className="space-y-4">
        <svg viewBox={countyMap.viewBox} className="h-auto w-full" aria-hidden="true" data-testid="county-map">
          {countyMap.counties.map((shape) => {
            const c = bySlug.get(shape.slug);
            return (
              <path
                key={shape.slug} d={shape.d} data-county={shape.slug}
                fill={c?.fill ?? legend[0]} stroke="#FFFFFF" strokeWidth={1}
                className={c?.href ? "cursor-pointer" : undefined}
                onPointerEnter={(e) => { if (e.pointerType === "mouse") setPicked(shape.slug); }}
                onPointerUp={(e) => onTap(shape.slug, e.pointerType)}
              />
            );
          })}
          {/* The picked county is drawn again on top so its outline is never hidden under a neighbor. */}
          {countyMap.counties.filter((s) => s.slug === activeSlug).map((shape) => (
            <path key={`on-${shape.slug}`} d={shape.d} fill="none" stroke="#B45309" strokeWidth={3} pointerEvents="none" data-active-county={shape.slug} />
          ))}
        </svg>
        <MapLegend legend={legend} lang={lang} />
      </figure>
      <div className="space-y-4">
        <div className={`min-h-24 rounded-xl bg-white p-4 ${SOFT}`} aria-live="polite" data-testid="map-box">
          {shown ? (
            <div className="space-y-1">
              {activeSlug === topSlug ? <p className="text-base font-semibold text-amber-ink">{h.mapTop}</p> : null}
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-xl font-semibold">{shown.name}</p>
                  <p className="text-base text-quiet">{shown.orgCount > 0 ? h.mapGroups(shown.orgCount) : h.mapNone}</p>
                </div>
                <p className="font-heading text-3xl tabular-nums text-money">{formatDollars(shown.dollars)}</p>
              </div>
              {shown.href ? (
                <Link href={shown.href} className="inline-flex min-h-12 items-center font-semibold text-money underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-focus">
                  {h.mapOpen(shown.name)}
                </Link>
              ) : null}
            </div>
          ) : (
            <p className="text-base text-quiet">{h.mapPick}</p>
          )}
        </div>
        <h3 className="font-heading text-2xl">{h.topCounties}</h3>
        <ol ref={listRef} className="space-y-1" data-testid="top-counties" onKeyDown={onListKey}>
          {top.map((c) => {
            const href = bySlug.get(c.slug)?.href ?? null;
            const on = activeSlug === c.slug;
            const cls = `flex min-h-12 items-center justify-between gap-4 rounded-xl px-3 py-2 text-lg ${on ? "bg-white" : ""}`;
            const inner = (
              <>
                <span className="min-w-0">
                  <span className="block font-semibold">{c.name}</span>
                  <span className="block text-base text-quiet">{h.mapGroups(c.orgCount)}</span>
                </span>
                <span className="font-heading text-xl tabular-nums text-money">{formatDollars(c.dollars)}</span>
              </>
            );
            const show = () => setPicked(c.slug);
            return (
              <li key={c.slug}>
                {href ? (
                  <Link
                    href={href} data-county-item onFocus={show} onMouseEnter={show}
                    className={`${cls} hover:bg-white focus-visible:outline-3 focus-visible:outline-focus`}
                  >
                    {inner}
                  </Link>
                ) : (
                  <div className={`${cls} focus-visible:outline-3 focus-visible:outline-focus`} tabIndex={0} data-county-item onFocus={show} onMouseEnter={show}>{inner}</div>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

function MapLegend({ legend, lang }: { legend: readonly string[]; lang: "en" | "es" }) {
  return (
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
  );
}
