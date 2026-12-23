"use client";
// Copies a short piece of text (a State ID, or all of them). If the browser blocks copying, the text is still on the page to select.
import { useEffect, useRef, useState } from "react";

const FOCUS = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus";
const RESET_MS = 2500;

interface CopyButtonProps {
  text: string;
  label: string;
  doneLabel: string;
  /** Said when the browser blocks copying; the text is still on the page to select. */
  failedLabel: string;
  /** Longer name for screen readers ("Copy State ID 123"). */
  ariaLabel?: string;
  testId?: string;
}

export function CopyButton({ text, label, doneLabel, failedLabel, ariaLabel, testId }: CopyButtonProps) {
  const [done, setDone] = useState(false);
  const [failed, setFailed] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(text);
      setFailed(false);
      setDone(true);
    } catch {
      setDone(false);
      setFailed(true);
    }
    timer.current = setTimeout(() => { setDone(false); setFailed(false); }, RESET_MS);
  }
  return (
    <>
      <span role="status" className="sr-only">{done ? doneLabel : failed ? failedLabel : ""}</span>
      <button
        type="button" onClick={copy} data-testid={testId} aria-label={done || failed ? undefined : ariaLabel}
        className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg bg-green-tint px-4 text-base font-semibold text-green-ink hover:bg-paper print:hidden ${FOCUS}`}
      >
        {done ? doneLabel : failed ? failedLabel : label}
      </button>
    </>
  );
}
