"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavItem { label: string; href: string }

// Pages that have a Spanish version. Everything else stays English when you switch.
const HAS_SPANISH = [/^\/$/, /^\/org\/[^/]+$/, /^\/claim$/, /^\/method$/, /^\/insights$/, /^\/check$/, /^\/research$/, /^\/checkup$/];

const NAV_EN: NavItem[] = [
  { label: "Find a group", href: "/#find" },
  { label: "Map", href: "/places" },
  { label: "Where money gets lost", href: "/insights" },
  { label: "Is this offer fair?", href: "/check" },
  { label: "Money check-up", href: "/checkup" },
  { label: "How it decides", href: "/how" },
  { label: "Method", href: "/method" },
  { label: "Claim help", href: "/claim" },
];
const NAV_ES: NavItem[] = [
  { label: "Buscar un grupo", href: "/es#find" },
  { label: "Mapa", href: "/places" },
  { label: "Dónde se pierde", href: "/es/insights" },
  { label: "¿Es justa esta oferta?", href: "/es/check" },
  { label: "Chequeo de dinero", href: "/es/checkup" },
  { label: "Cómo decide", href: "/how" },
  { label: "Método", href: "/es/method" },
  { label: "Ayuda para reclamar", href: "/es/claim" },
];

// The links use prefetch={false}: the default viewport prefetch pulled seven more pages (about 70 KB) on every page view,
// which is the slow part on a phone. A page still loads on tap (the pages are small and cached).
/** The other-language address for this page (Spanish home when a page has no Spanish version). */
export function switchHref(pathname: string): string {
  if (pathname === "/es" || pathname.startsWith("/es/")) return pathname.slice(3) || "/";
  return HAS_SPANISH.some((re) => re.test(pathname)) ? `/es${pathname === "/" ? "" : pathname}` : "/es";
}

const LINK = "inline-flex min-h-12 shrink-0 items-center rounded-lg px-3 text-[15px] font-semibold text-ink hover:bg-field focus-visible:outline-3 focus-visible:outline-offset-[-3px] focus-visible:outline-focus xl:px-2 xl:text-base";

export function SiteHeader() {
  const pathname = usePathname();
  const es = pathname === "/es" || pathname.startsWith("/es/");
  const nav = es ? NAV_ES : NAV_EN;
  const isHere = (href: string) => href === pathname;
  // The Spanish links are longer: one row needs about 1,300 px but the page column is 1,152 px, so on wide screens
  // they get their own row under the logo and may wrap. English fits one row only from 1280 px up (tighter padding there); below that it wraps like Spanish (nothing may ever scroll sideways).
  const row = es ? "" : "xl:flex-nowrap";
  const switchOrder = es ? "lg:ml-auto" : "lg:ml-auto xl:order-last";
  const navWidth = es ? "lg:w-full lg:p-0" : "lg:w-full lg:p-0 xl:w-auto";
  const listWrap = es ? "" : "xl:w-max xl:flex-nowrap";
  return (
    <header className="print:hidden md:sticky top-0 z-30 bg-paper/95 shadow-[0_1px_0_rgb(28_36_32/.04),0_6px_18px_-12px_rgb(28_36_32/.25)] backdrop-blur supports-[backdrop-filter]:bg-paper/85">
      <div className={`mx-auto flex max-w-6xl flex-wrap items-center gap-x-2 px-4 md:px-8 ${row}`}>
        <Link
          href={es ? "/es" : "/"}
          prefetch={false}
          className="mr-auto inline-flex min-h-12 items-center rounded font-heading text-[26px] font-semibold tracking-tight text-money focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus lg:mr-4"
        >
          Owed
        </Link>
        <a href={switchHref(pathname)} lang={es ? "en" : "es"} hrefLang={es ? "en" : "es"} className={`${LINK} text-money ${switchOrder}`}>
          {es ? "English" : "Español"}
        </a>
        {/* Phones and tablets: the links wrap onto two rows (no hidden sideways scroll); the header is not sticky there,
            so two rows never cover the page. Wide screens: one row, sticky. */}
        <nav aria-label={es ? "Principal" : "Main"} className={`-mx-3 w-[calc(100%+1.5rem)] pb-1 lg:mx-0 ${navWidth}`}>
          <ul className={`flex flex-wrap gap-x-1 ${listWrap}`}>
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} prefetch={false} aria-current={isHere(item.href) ? "page" : undefined} className={`${LINK} aria-[current=page]:bg-green-tint aria-[current=page]:text-green-ink`}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
