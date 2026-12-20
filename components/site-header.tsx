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

// A floating capsule (VEDHANTH-TASTE rule 5): logo chip + 4 links, language as its own chip. Wide screens: fixed at the
// top. Phones and tablets: it sits at the top of the page and scrolls away, so two rows never cover anything.
const LINK = "inline-flex min-h-11 shrink-0 items-center rounded-md px-3 text-[15px] font-semibold text-ink/80 transition-colors duration-150 hover:bg-white/70 hover:text-ink focus-visible:outline-3 focus-visible:outline-offset-[-3px] focus-visible:outline-focus xl:text-base";
const CHIP = "min-h-11 items-center rounded-lg focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus";

export function SiteHeader() {
  const pathname = usePathname();
  const es = pathname === "/es" || pathname.startsWith("/es/");
  const nav = es ? NAV_ES : NAV_EN;
  const isHere = (href: string) => href === pathname;
  return (
    <header data-site-header className="print:hidden relative z-40 px-3 pt-3 lg:fixed lg:inset-x-0 lg:top-0 lg:px-6 lg:pt-5 lg:pointer-events-none">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 lg:flex-nowrap lg:justify-center">
        <div className="flex w-full flex-wrap items-center gap-1 rounded-xl bg-white/55 p-1.5 text-ink shadow-[0_18px_40px_-18px_rgb(6_61_39/.45),inset_0_0_0_1px_rgb(255_255_255/.7)] backdrop-blur-xl backdrop-saturate-150 lg:pointer-events-auto lg:w-auto lg:flex-nowrap">
          <Link
            href={es ? "/es" : "/"}
            className={`${CHIP} mr-auto inline-flex bg-money px-3.5 font-heading text-xl font-bold uppercase tracking-[0.08em] text-paper lg:mr-1`}
          >
            Owed
          </Link>
          <a href={switchHref(pathname)} lang={es ? "en" : "es"} hrefLang={es ? "en" : "es"} className={`${LINK} underline decoration-2 underline-offset-4 !text-money lg:hidden`}>
            {es ? "English" : "Español"}
          </a>
          <nav aria-label={es ? "Principal" : "Main"} className="w-full lg:w-auto">
            <ul className="flex flex-wrap gap-x-0.5 lg:flex-nowrap">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} aria-current={isHere(item.href) ? "page" : undefined} className={`${LINK} aria-[current=page]:bg-white aria-[current=page]:text-ink`}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <a
          href={switchHref(pathname)}
          lang={es ? "en" : "es"}
          hrefLang={es ? "en" : "es"}
          className={`${CHIP} hidden bg-white/55 px-4 text-[15px] font-semibold text-money shadow-[0_12px_30px_-14px_rgb(6_61_39/.45),inset_0_0_0_1px_rgb(255_255_255/.7)] backdrop-blur-xl transition-colors duration-150 hover:bg-white lg:pointer-events-auto lg:absolute lg:top-5 lg:right-6 lg:inline-flex xl:right-10`}
        >
          {es ? "English" : "Español"}
        </a>
      </div>
    </header>
  );
}
