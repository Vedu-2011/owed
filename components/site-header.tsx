"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavItem { label: string; href: string }

// Pages that have a Spanish version. Everything else stays English when you switch.
const HAS_SPANISH = [/^\/$/, /^\/org\/[^/]+$/, /^\/claim$/, /^\/method$/, /^\/insights$/, /^\/check$/, /^\/research$/, /^\/checkup$/];

// Four links plus "More" (it jumps to the page footer, which lists the rest). Keeps the header to one row on wide screens.
const NAV_EN: NavItem[] = [
  { label: "Find a group", href: "/#find" },
  { label: "Is this offer fair?", href: "/check" },
  { label: "Where money gets lost", href: "/insights" },
  { label: "Claim help", href: "/claim" },
  { label: "More", href: "#more" },
];
const NAV_ES: NavItem[] = [
  { label: "Buscar un grupo", href: "/es#find" },
  { label: "¿Es justa esta oferta?", href: "/es/check" },
  { label: "Dónde se pierde", href: "/es/insights" },
  { label: "Ayuda para reclamar", href: "/es/claim" },
  { label: "Más", href: "#more" },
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
  // Four links + More fit one row from 1280 px up in both languages; below that they wrap (nothing scrolls sideways).
  const row = "xl:flex-nowrap";
  const switchOrder = "lg:ml-auto xl:order-last";
  const navWidth = "lg:w-full lg:p-0 xl:w-auto";
  const listWrap = "xl:w-max xl:flex-nowrap";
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
