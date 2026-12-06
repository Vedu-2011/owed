// The safety line every Owed page must show (docs/SETUP.md special rule 5, prompts/_owed-rules.md).
export const SAFETY_LINE =
  "Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone to claim.";

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-stone-900 py-8 text-stone-100">
      <div className="mx-auto max-w-3xl space-y-2 px-5">
        <p className="text-lg font-semibold leading-snug" data-testid="safety-line">{SAFETY_LINE}</p>
        <p className="text-sm text-stone-300">Owed is a free student project. No sign-up, no fees.</p>
      </div>
    </footer>
  );
}
