"use client";
// Copies the board-note draft as plain text. If the browser blocks copying, the note stays on the page to select by hand.
import { useState } from "react";

const FOCUS = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus";

export function CopyNoteButton({ text, label, doneLabel }: { text: string; label: string; doneLabel: string }) {
  const [done, setDone] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setDone(true);
      setTimeout(() => setDone(false), 2500);
    } catch {
      setDone(false);
    }
  }
  return (
    <>
    <span role="status" className="sr-only">{done ? doneLabel : ""}</span>
    <button type="button" onClick={copy} data-testid="copy-note"
      className={`min-h-12 rounded-xl bg-green-tint px-6 py-3 text-lg font-semibold text-green-ink hover:bg-paper sm:self-start print:hidden ${FOCUS}`}>
      {done ? doneLabel : label}
    </button>
    </>
  );
}
