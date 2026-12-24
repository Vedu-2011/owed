"use client";
// The one button on the first screen: one click opens a real group's result in the search panel beside it.
import type { MouseEvent } from "react";
import { askForSample, type TrySample } from "@/lib/ui/try-sample";

export function TrySampleButton({ sample, orgBase, label }: { sample: TrySample; orgBase: string; label: string }) {
  function onClick(e: MouseEvent<HTMLAnchorElement>) {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (askForSample(sample)) e.preventDefault();
  }
  return (
    <a href={`${orgBase}/${sample.ein}`} onClick={onClick} className="fx-try" data-testid="try-sample">
      {label}
    </a>
  );
}
