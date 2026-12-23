"use client";
// Copies a short piece of text (a State ID, or all of them). If the browser blocks copying, the text is still on the page to select.
import { useState } from "react";

const FOCUS = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus";
const RESET_MS = 2500;

interface CopyButtonProps {
  text: string;
  label: string;
  doneLabel: string;
  /** Longer name for screen readers ("Copy State ID 123"). */
  ariaLabel?: string;
  testId?: string;
}

export function CopyButton({ text, label, doneLabel, ariaLabel, testId }: CopyButtonProps) {
  const [done, setDone] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setDone(true);
      setTimeout(() => setDone(false), RESET_MS);
    } catch {
      setDone(false);
    }
  }
  return (
    <>
      <span role="status" className="sr-only">{done ? doneLabel : ""}</span>
      <button
        type="button" onClick={copy} data-testid={testId} aria-label={done ? undefined : ariaLabel}
        className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg bg-green-tint px-4 text-base font-semibold text-green-ink hover:bg-paper print:hidden ${FOCUS}`}
      >
        {done ? doneLabel : label}
      </button>
    </>
  );
}
