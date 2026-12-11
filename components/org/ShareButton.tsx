"use client";
// Copies this page's link so a parent or treasurer can send it to the group's board.
import { useState } from "react";
import { Check, Link2 } from "lucide-react";
import { ORG_STRINGS } from "@/lib/ui/org-strings";
import type { Lang } from "@/lib/ui/strings";

export function ShareButton({ lang }: { lang: Lang }) {
  const o = ORG_STRINGS[lang];
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setState("copied");
    } catch {
      setState("failed");
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button" onClick={copy}
        className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-white px-5 text-lg font-semibold text-money shadow-[0_1px_2px_rgb(28_36_32/.08),0_4px_12px_rgb(28_36_32/.08)] hover:bg-green-tint focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        {state === "copied" ? <Check aria-hidden="true" className="size-5" /> : <Link2 aria-hidden="true" className="size-5" />}
        {o.share}
      </button>
      <p aria-live="polite" className="text-base text-quiet">{state === "copied" ? o.copied : state === "failed" ? o.copyFail : ""}</p>
    </div>
  );
}
