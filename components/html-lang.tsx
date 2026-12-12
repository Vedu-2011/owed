"use client";
// Spanish pages live under /es. The root layout is shared (and static), so <html lang> starts as "en";
// HTML_LANG_SCRIPT fixes it before the first paint and HtmlLang keeps it right on in-app navigation.
import { useEffect } from "react";
import { usePathname } from "next/navigation";

export const langForPath = (pathname: string): "en" | "es" => (/^\/es(\/|$)/.test(pathname) ? "es" : "en");

export const HTML_LANG_SCRIPT =
  "document.documentElement.lang=/^\\/es(\\/|$)/.test(location.pathname)?'es':'en';";

export function HtmlLang() {
  const pathname = usePathname();
  useEffect(() => {
    document.documentElement.lang = langForPath(pathname);
  }, [pathname]);
  return null;
}
