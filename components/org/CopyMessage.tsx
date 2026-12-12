"use client";
// Copies the ready-made short message so a parent or volunteer can paste it into an email or a text. Nothing is sent.
import { useState } from "react";
import { Check, Copy } from "lucide-react";

interface CopyMessageProps { text: string; label: string; copied: string; failed: string }

export function CopyMessage({ text, label, copied, failed }: CopyMessageProps) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button" onClick={copy} data-testid="copy-message"
        className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-money px-5 text-lg font-semibold text-white hover:bg-money-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        {state === "copied" ? <Check aria-hidden="true" className="size-5" /> : <Copy aria-hidden="true" className="size-5" />}
        {label}
      </button>
      <p aria-live="polite" className="text-base text-quiet">{state === "copied" ? copied : state === "failed" ? failed : ""}</p>
    </div>
  );
}
