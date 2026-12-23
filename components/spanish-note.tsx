"use client";
// Shown on every /es page: the Spanish was written with AI help and no native speaker has read it yet.
import { usePathname } from "next/navigation";
import { langForPath } from "@/components/html-lang";

const HOME_ES = /^\/es\/?$/;

/** `place="page"` (the layout) skips the Spanish home page: there the note sits one scroll down, in the first section
 *  under the headline (`place="home"`), so the first screen stays the headline only. */
export function SpanishNote({ place = "page" }: { place?: "page" | "home" }) {
  const pathname = usePathname();
  if (langForPath(pathname) !== "es") return null;
  if ((place === "home") !== HOME_ES.test(pathname)) return null;
  return (
    <p lang="es" data-testid="spanish-note" className="mb-6 rounded-xl bg-amber-tint print:hidden px-4 py-3 text-base text-amber-ink">
      El español de este sitio todavía no lo ha revisado una persona que lo hable de forma nativa. Puede tener errores. Si algo no se entiende, la versión en inglés de la misma página es la que cuenta.
    </p>
  );
}
