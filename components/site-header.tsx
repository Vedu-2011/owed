"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export interface NavItem { label: string; href: string }

// Pages that have a Spanish version. Everything else stays English when you switch.
const HAS_SPANISH = [/^\/$/, /^\/org\/[^/]+$/, /^\/claim$/, /^\/method$/, /^\/insights$/, /^\/check$/, /^\/research$/, /^\/checkup$/, /^\/explore$/, /^\/extension$/, /^\/org\/[^/]+\/notice$/];

// Four links plus "More" (it jumps to the page footer, which lists the rest).
export const NAV_EN: NavItem[] = [
  { label: "Find a group", href: "/#find" },
  { label: "Is this offer fair?", href: "/check" },
  { label: "Where money gets lost", href: "/insights" },
  { label: "Claim help", href: "/claim" },
  { label: "More", href: "#more" },
];
export const NAV_ES: NavItem[] = [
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

const LINKS_ID = "cap-links";

/** One floating capsule: the name, four links + More, and the language switch.
 *  Under 1024 px the links fold behind a Menu button, so the first screen stays the headline only. */
export function SiteHeader() {
  const pathname = usePathname();
  const es = pathname === "/es" || pathname.startsWith("/es/");
  const nav = es ? NAV_ES : NAV_EN;
  // The menu remembers the page it was opened on, so going to another page closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const setOpen = (next: boolean) => setOpenOn(next ? pathname : null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    // The links come before the Menu button in the page, so opening it moves focus to the first link.
    navRef.current?.querySelector<HTMLElement>("a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpenOn(null);
      menuButton.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="site-cap print:hidden" data-open={open ? "true" : undefined}>
      <div className="cap">
        <Link href={es ? "/es" : "/"} prefetch={false} className="cap-name" onClick={() => setOpen(false)}>Owed</Link>
        <nav ref={navRef} aria-label={es ? "Principal" : "Main"} id={LINKS_ID} className="cap-nav">
          <ul>
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} prefetch={false} aria-current={item.href === pathname ? "page" : undefined} className="cap-link" onClick={() => setOpen(false)}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <a href={switchHref(pathname)} lang={es ? "en" : "es"} hrefLang={es ? "en" : "es"} className="cap-link cap-lang" onClick={() => setOpen(false)}>
          {es ? "English" : "Español"}
        </a>
        <button ref={menuButton} type="button" className="cap-link cap-menu" aria-expanded={open} aria-controls={LINKS_ID} onClick={() => setOpen(!open)}>
          {open ? (es ? "Cerrar" : "Close") : (es ? "Menú" : "Menu")}
        </button>
      </div>
      {/* Without JavaScript the Menu button cannot open, so the links simply show. */}
      <noscript><style>{".cap-nav{display:block!important}.cap-menu{display:none!important}@media(max-width:1023px){.site-cap{height:auto;position:static}.cap{flex-wrap:wrap;border-radius:26px}.cap-nav{position:static!important;order:3;width:100%;box-shadow:none!important;padding:0 0 8px!important;background:transparent!important}}"}</style></noscript>
    </header>
  );
}
