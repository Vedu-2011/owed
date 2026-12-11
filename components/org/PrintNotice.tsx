"use client";
// Opens the browser's print box for the one-page notice. Hidden on paper.
import { Printer } from "lucide-react";

export function PrintNotice({ label }: { label: string }) {
  return (
    <button
      type="button" onClick={() => window.print()} data-testid="print-notice"
      className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-money px-5 text-lg font-semibold text-white hover:bg-money-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus print:hidden"
    >
      <Printer aria-hidden="true" className="size-5" />
      {label}
    </button>
  );
}
