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

export const CONTROLLER_FACTS = {
  snapshot: { value: "December 2, 2026", check: "2026-12-02", file: NOTES.controller },
  downloaded: { value: "December 5, 2026", check: "Dec 5, 2026", file: NOTES.controller },
  bytes: { value: "167,609,055", check: "167,609,055", file: NOTES.controller },
  ownerRows: { value: "3,898,892", check: "3,898,892", file: NOTES.controller },
  properties: { value: "3,364,790", check: "3,364,790", file: NOTES.controller },
  orgRows: { value: "284,440", check: "284,440", file: NOTES.controller },
  orgProperties: { value: "283,143", check: "283,143", file: NOTES.controller },
} satisfies Record<string, Fact>;

export const IRS_FACTS = {
  posted: { value: "November 10, 2026", check: "November 10, 2026", file: NOTES.irs },
  downloaded: { value: "December 5, 2026", check: "December 5, 2026", file: NOTES.irs },
  bytes: { value: "35,463,724", check: "35,463,724", file: NOTES.irs },
  rows: { value: "204,755", check: "204,755", file: NOTES.irs },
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
