// Picks real example groups from whichever data set the site is serving (sample by default, live with OWED_DATA=live).
// Names are read at run time, never typed into a test, so the same specs pass in both modes.
import fs from "node:fs";
import path from "node:path";

const SOURCE = process.env.OWED_DATA === "live" ? "live" : "sample";
const DIR = process.env.OWED_DATA_DIR ?? path.join(process.cwd(), "public-data", SOURCE);

interface IndexOrg { ein: string; name: string; city: string }
interface OrgFile { matches: { tier: string }[] }

export interface Example { ein: string; name: string; city: string }
export interface ActiveExamples {
  /** A group with at least one Confirmed match. */
  confirmed: Example;
  /** A group with a Likely match and no Confirmed one. */
  likely: Example;
  /** A group with only Can't-tell matches. Null when the data set publishes none (live does not). */
  cantTell: Example | null;
  /** A group whose name spells out "Parent Teacher Association", plus the same name written with "PTA". */
  ptaShortForm: (Example & { shortQuery: string }) | null;
}

const tiersOf = (ein: string): Set<string> => {
  const file = path.join(DIR, "orgs", `${ein}.json`);
  if (!fs.existsSync(file)) return new Set();
  return new Set((JSON.parse(fs.readFileSync(file, "utf8")) as OrgFile).matches.map((m) => m.tier));
};

let cached: ActiveExamples | null = null;
export function activeExamples(): ActiveExamples {
  if (cached) return cached;
  const orgs = (JSON.parse(fs.readFileSync(path.join(DIR, "index.json"), "utf8")) as { orgs: IndexOrg[] }).orgs;
  let confirmed: Example | undefined, likely: Example | undefined, cantTell: Example | undefined;
  let ptaShortForm: ActiveExamples["ptaShortForm"] = null;
  const PTA = /parent teacher association/i;
  for (const o of orgs) {
    if (!ptaShortForm && PTA.test(o.name) && !/[^A-Za-z0-9 ]/.test(o.name)) {
      ptaShortForm = { ein: o.ein, name: o.name, city: o.city, shortQuery: o.name.replace(PTA, "PTA") };
    }
    if (confirmed && likely && cantTell && ptaShortForm) break;
    if (confirmed && likely && (cantTell || ptaShortForm)) continue;
    const tiers = tiersOf(o.ein);
    const ex = { ein: o.ein, name: o.name, city: o.city };
    if (tiers.has("confirmed")) confirmed ??= ex;
    else if (tiers.has("likely")) likely ??= ex;
    else if (tiers.has("cant_tell")) cantTell ??= ex;
  }
  if (!confirmed || !likely) throw new Error(`Data set "${SOURCE}" has no Confirmed or no Likely example`);
  cached = { confirmed, likely, cantTell: cantTell ?? null, ptaShortForm };
  return cached;
}

/** A search that finds the group: its full name (every word must match). */
export const searchFor = (o: Example): string => o.name;
