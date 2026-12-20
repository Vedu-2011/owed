"use client";
// Shown on every /es page: the Spanish was written with AI help and no native speaker has read it yet.
import { usePathname } from "next/navigation";
import { langForPath } from "@/components/html-lang";

export function SpanishNote() {
  if (langForPath(usePathname()) !== "es") return null;
  return (
    <p lang="es" data-testid="spanish-note" className="mb-6 rounded-xl bg-amber-tint print:hidden px-4 py-3 text-base text-amber-ink">
      El español de este sitio todavía no lo ha revisado una persona que lo hable de forma nativa. Puede tener errores. Si algo no se entiende, la versión en inglés de la misma página es la que cuenta.
    </p>
  );
}
