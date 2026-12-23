"use client";
// Loads one group's action facts (/api/action) and shows the action card in place. Used by the home search.
// If the load fails it says so plainly and links to the group page: never a blank card.
import { useEffect, useRef, useState } from "react";
import type { ActionData } from "@/lib/check/action";
import { actionStrings } from "@/lib/ui/action-strings";
import type { Lang } from "@/lib/ui/strings";
import { ActionResult } from "./ActionResult";

const cache = new Map<string, ActionData>();

async function load(ein: string): Promise<ActionData | null> {
  const hit = cache.get(ein);
  if (hit) return hit;
  try {
    const r = await fetch(`/api/action?org=${encodeURIComponent(ein)}`);
    if (!r.ok) return null;
    const d = (await r.json()) as ActionData;
    cache.set(ein, d);
    return d;
  } catch {
    return null;
  }
}

interface ActionPickerProps {
  ein: string;
  lang: Lang;
  groupHref: string;
  /** Move keyboard focus to the card's title when it shows (after a pick, not while typing). */
  focusOnShow: boolean;
  onData?: (d: ActionData | null) => void;
}

export function ActionPicker({ ein, lang, groupHref, focusOnShow, onData }: ActionPickerProps) {
  const a = actionStrings(lang);
  const [state, setState] = useState<{ ein: string; data: ActionData | null } | null>(cache.has(ein) ? { ein, data: cache.get(ein) ?? null } : null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let live = true;
    void load(ein).then((data) => { if (live) { setState({ ein, data }); onData?.(data); } });
    return () => { live = false; };
    // onData is a stable setter from the parent
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ein]);

  const ready = state?.ein === ein ? state : null;
  useEffect(() => {
    if (!focusOnShow) return;
    const target = ready?.data ? box.current?.querySelector<HTMLElement>("[data-testid=action-title]") : box.current;
    target?.focus();
  }, [ready, focusOnShow]);

  if (!ready) return <div ref={box} tabIndex={-1} className="outline-none"><p className="px-3 py-4 text-base text-quiet" data-testid="action-loading" role="status">{a.loading}</p></div>;
  if (!ready.data) {
    return (
      <div ref={box} tabIndex={-1} className="space-y-2 p-3 outline-none" data-testid="action-failed">
        <p className="text-base">{a.failed}</p>
        <a href={groupHref} className="inline-flex min-h-12 items-center font-semibold text-money underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-focus">{a.fullPage}</a>
      </div>
    );
  }
  return <div ref={box}><ActionResult data={ready.data} lang={lang} fullPageHref={groupHref} headingId={`action-${ein}`} /></div>;
}
