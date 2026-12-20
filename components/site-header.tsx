"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavItem { label: string; href: string }

// Pages that have a Spanish version. Everything else stays English when you switch.
const HAS_SPANISH = [/^\/$/, /^\/org\/[^/]+$/, /^\/claim$/, /^\/method$/, /^\/insights$/, /^\/check$/, /^\/research$/];

// Max 4 links + language (DESIGN-GUIDE). Map, How it decides and Claim help are in the footer.
const NAV_EN: NavItem[] = [
  { label: "Find a group", href: "/#find" },
  { label: "Where money gets lost", href: "/insights" },
  { label: "Is this offer fair?", href: "/check" },
  { label: "Method", href: "/method" },
];
const NAV_ES: NavItem[] = [
  { label: "Buscar un grupo", href: "/es#find" },
  { label: "Dónde se pierde", href: "/es/insights" },
  { label: "¿Es justa esta oferta?", href: "/es/check" },
  { label: "Método", href: "/es/method" },
];

/** The other-language address for this page (Spanish home when a page has no Spanish version). */
export function switchHref(pathname: string): string {
  if (pathname === "/es" || pathname.startsWith("/es/")) return pathname.slice(3) || "/";
  return HAS_SPANISH.some((re) => re.test(pathname)) ? `/es${pathname === "/" ? "" : pathname}` : "/es";
}

const LINK = "inline-flex min-h-12 shrink-0 items-center px-3 text-base font-semibold text-paper/90 transition-colors hover:text-white hover:shadow-[inset_0_-3px_0_rgb(255_255_255/.5)] focus-visible:outline-3 focus-visible:outline-offset-[-3px] focus-visible:outline-white xl:text-[17px]";

export function SiteHeader() {
  const pathname = usePathname();
  const es = pathname === "/es" || pathname.startsWith("/es/");
  const nav = es ? NAV_ES : NAV_EN;
  const isHere = (href: string) => href === pathname;
  return (
    <header className="print:hidden md:sticky top-0 z-30 bg-money-dark text-paper">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-2 px-4 md:px-8 lg:flex-nowrap">
        <Link
          href={es ? "/es" : "/"}
          className="mr-auto inline-flex min-h-14 items-center rounded font-heading text-[28px] font-bold uppercase tracking-[0.06em] text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white lg:mr-6"
        >
          Owed
        </Link>
        <a href={switchHref(pathname)} lang={es ? "en" : "es"} hrefLang={es ? "en" : "es"} className={`${LINK} !text-white underline decoration-2 underline-offset-4 lg:order-last lg:ml-auto`}>
          {es ? "English" : "Español"}
        </a>
        {/* Phones and tablets: the links wrap onto two rows (no hidden sideways scroll); the header is not sticky there,
            so two rows never cover the page. Wide screens: one row, sticky. */}
        <nav aria-label={es ? "Principal" : "Main"} className="-mx-3 w-[calc(100%+1.5rem)] pb-1 lg:mx-0 lg:w-auto lg:p-0">
          <ul className="flex flex-wrap gap-x-1 lg:w-max lg:flex-nowrap">
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} aria-current={isHere(item.href) ? "page" : undefined} className={`${LINK} aria-[current=page]:text-white aria-[current=page]:shadow-[inset_0_-3px_0_white]`}>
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
