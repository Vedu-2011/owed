// Every number the /method page shows about the two data files. Each one has `check`: the exact text that must appear in
// the cited notes file (tests/method checks it). Never retype a number from memory: copy it from the notes file.

export const NOTES = {
  controller: "docs/DATA-NOTES.md",
  irs: "docs/ORGS-NOTES.md",
  spec: "docs/MATCHING-SPEC.md",
  plan: "docs/ARCHITECTURE.md",
} as const;

export interface Fact {
  /** What the page prints. */
  value: string;
  /** Text that must appear in `file`. */
  check: string;
  file: (typeof NOTES)[keyof typeof NOTES];
}

export const CONTROLLER_URL = "https://sco.ca.gov/upd_download_property_records.html";
export const CONTROLLER_ZIP_URL = "https://claimit.ca.gov/upd-property-records/04_From_500_To_Beyond.zip";
export const IRS_URL = "https://www.irs.gov/pub/irs-soi/eo_ca.csv";
export const IRS_LIST_URL = "https://www.irs.gov/charities-non-profits/exempt-organizations-business-master-file-extract-eo-bmf";

// Dec 16 State file + Dec 7 IRS list (Global FinTech round 2). The `check` texts are in the "Method page facts" section
// of docs/DATA-NOTES.md, copied there from ~/Hackathons/_data/owed/gf/gf2/run-dec16/ (controller-summary.json, raw headers).
export const CONTROLLER_FACTS = {
  snapshot: { value: "December 16, 2026", check: "State file date: December 16, 2026", file: NOTES.controller },
  downloaded: { value: "December 17, 2026", check: "State file downloaded: December 17, 2026", file: NOTES.controller },
  bytes: { value: "168,938,775", check: "State ZIP bytes: 168,938,775", file: NOTES.controller },
  ownerRows: { value: "3,938,391", check: "Owner rows: 3,938,391", file: NOTES.controller },
  properties: { value: "3,397,770", check: "Unique properties: 3,397,770", file: NOTES.controller },
  orgRows: { value: "287,207", check: "Organization-looking rows: 287,207", file: NOTES.controller },
  orgProperties: { value: "285,891", check: "Properties with an organization-looking row: 285,891", file: NOTES.controller },
} satisfies Record<string, Fact>;

export const IRS_FACTS = {
  posted: { value: "December 7, 2026", check: "IRS list posted: December 7, 2026", file: NOTES.controller },
  downloaded: { value: "December 17, 2026", check: "IRS list downloaded: December 17, 2026", file: NOTES.controller },
  bytes: { value: "35,547,799", check: "IRS file bytes: 35,547,799", file: NOTES.controller },
  rows: { value: "205,183", check: "IRS rows: 205,183", file: NOTES.controller },
} satisfies Record<string, Fact>;

export const PLAN_FACTS = {
  benchPairs: { value: "300", check: "300 pairs", file: NOTES.plan },
  benchTarget: { value: "98", check: "98 times in 100", file: NOTES.plan },
  nameScore: { value: "80", check: "nameScore >= 80", file: NOTES.spec },
  lead: { value: "10", check: "at least a 10-point name-score lead", file: NOTES.spec },
} satisfies Record<string, Fact>;

// The university vs honor-society chapter bug (DATA-NOTES "Error check"). Shown in the pipeline section's facts.
export const BUG_FACTS = {
  wrongConfirmed: { value: "3", check: "3 Confirmed became Can't tell", file: NOTES.controller },
} satisfies Record<string, Fact>;

export const ALL_FACTS: readonly Fact[] = [
  ...Object.values(CONTROLLER_FACTS),
  ...Object.values(IRS_FACTS),
  ...Object.values(PLAN_FACTS),
  ...Object.values(BUG_FACTS),
];
