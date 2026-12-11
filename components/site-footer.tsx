// The safety line every Owed page must show (docs/SETUP.md special rule 5, prompts/_owed-rules.md).
export const SAFETY_LINE =
  "Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone to claim.";

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-ink py-8 text-paper">
      <div className="mx-auto max-w-5xl space-y-2 px-4 md:px-8">
        <p className="text-lg font-semibold leading-snug" data-testid="safety-line">{SAFETY_LINE}</p>
        <p className="text-sm text-paper/80">Owed is a free student project. No sign-up, no fees.</p>
      </div>
    </footer>
  );
}
