"use client";
// Loads /api/home-data once per page view and shares it between the search box and "Money near you".
import { useEffect, useState } from "react";
import { HOME_DATA_URL, type HomeData } from "@/lib/ui/home-rows";

let pending: Promise<HomeData | null> | null = null;

function load(): Promise<HomeData | null> {
  pending ??= fetch(HOME_DATA_URL)
    .then((r) => (r.ok ? (r.json() as Promise<HomeData>) : null))
    .catch(() => null)
    .then((d) => { if (!d) pending = null; return d; }); // a failed load can be tried again later
  return pending;
}

/** The given data if the server already sent it (a ?q= or ?near= link), else the fetched data once it arrives. */
export function useHomeData<T>(given: T, has: (t: T) => boolean, pick: (d: HomeData) => T): T {
  const [loaded, setLoaded] = useState<T | null>(null);
  const hasGiven = has(given);
  useEffect(() => {
    if (hasGiven) return;
    let live = true;
    void load().then((d) => { if (live && d) setLoaded(pick(d)); });
    return () => { live = false; };
    // pick is a fixed selector per caller
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasGiven]);
  return hasGiven ? given : (loaded ?? given);
}
