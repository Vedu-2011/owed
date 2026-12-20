"use client";
// Prints the /claim page as a one-page checklist a treasurer can bring to a board meeting.
// The site header, footer and this button hide themselves when printing (Tailwind's print: variant).
const FOCUS = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus";

export function PrintButton({ label, hint }: { label: string; hint: string }) {
  return (
    <div className="flex flex-col gap-1 print:hidden" data-testid="print-checklist">
      <button
        type="button"
        onClick={() => window.print()}
        className={`flex min-h-12 w-full items-center justify-center rounded-xl bg-green-tint px-6 py-3 text-lg font-semibold text-green-ink hover:bg-field sm:w-auto sm:self-start ${FOCUS}`}
      >
        {label}
      </button>
      <p className="text-base text-quiet">{hint}</p>
    </div>
  );
}
