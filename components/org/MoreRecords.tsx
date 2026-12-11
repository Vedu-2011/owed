"use client";
// Long record lists start short: the first few records show, the rest wait behind a "Show all N records" button.
// Hidden records are display:none (not read by screen readers) until opened; opening moves focus to the first
// newly shown record so keyboard and screen-reader users land on the new content.
// The server marks hidden-at-first items with EXTRA_RECORD from lib/ui/more-records.ts (a plain module: a server
// component cannot read plain values from a "use client" file).
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

interface MoreRecordsProps {
  /** False when every record already shows: no button, nothing hidden. */
  hasMore: boolean;
  showAllLabel: string;
  showFewerLabel: string;
  children: ReactNode;
}

export function MoreRecords({ hasMore, showAllLabel, showFewerLabel, children }: MoreRecordsProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const opened = useRef(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || !opened.current) return;
    opened.current = false;
    box.current?.querySelector<HTMLElement>("[data-first-extra]")?.focus();
  }, [open]);

  return (
    <div id={id} ref={box} data-collapsed={hasMore && !open} className="group/records space-y-8">
      {children}
      {hasMore ? (
        <button
          type="button" aria-expanded={open} aria-controls={id} data-testid="show-all-records"
          onClick={() => { opened.current = !open; setOpen(!open); }}
          className="inline-flex min-h-12 items-center rounded-xl bg-white px-6 text-lg font-semibold text-money shadow-[0_1px_2px_rgb(28_36_32/.06),0_4px_16px_rgb(28_36_32/.06)] hover:bg-green-tint focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          {open ? showFewerLabel : showAllLabel}
        </button>
      ) : null}
    </div>
  );
}
