"use client";
import { usePathname } from "next/navigation";
// The safety line every Owed page must show (docs/SETUP.md special rule 5, prompts/_owed-rules.md).
export const SAFETY_LINE =
  "Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone to claim.";

export function SiteFooter() {
  const es = usePathname().startsWith("/es");
  return (
    <footer className="mt-auto bg-ink py-8 text-paper">
      <div className="mx-auto max-w-5xl space-y-2 px-4 md:px-8">
        <p className="text-lg font-semibold leading-snug" data-testid="safety-line">{SAFETY_LINE}</p>
        <p className="text-sm text-paper/80" lang={es ? "es" : undefined}>
          {es ? "Owed es un proyecto estudiantil gratuito. Sin registro, sin costo." : "Owed is a free student project. No sign-up, no fees."}
        </p>
      </div>
    </footer>
  );
}
