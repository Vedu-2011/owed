// The group tables we publish. One spec = one way of cutting all California organizations into groups.

import {
  AGE_GROUPS, AGE_UNKNOWN, BAND_CODES, BAND_LABELS, FILING_GROUPS, NTEE_LETTERS, NTEE_NONE, NTEE_ROLLUP, SUBSECTION_LABELS,
  ageGroup, filingGroup, nteeLetter, nteeRollup,
} from "./codes";
import type { Spec } from "./tables";

const band = (code: string | null) => ((code ?? "").trim() in BAND_LABELS ? (code ?? "").trim() : "0");

export const SPECS: Spec[] = [
  {
    id: "all",
    title: "All California organizations in the IRS file",
    groups: [{ id: "all", label: "All" }],
    keyOf: () => "all",
  },
  {
    id: "size-income",
    title: "By income band (IRS INCOME_CD, latest return)",
    note: "Code 0 means $0 on the latest return. The IRS doc does not say what the code is for an organization with no return on file, so code 0 mixes the two. See the filing table.",
    groups: BAND_CODES.map((c) => ({ id: c, label: `${c}: ${BAND_LABELS[c]}` })),
    keyOf: (r) => band(r.income),
  },
  {
    id: "size-asset",
    title: "By asset band (IRS ASSET_CD, latest return)",
    note: "Same caveat for code 0.",
    groups: BAND_CODES.map((c) => ({ id: c, label: `${c}: ${BAND_LABELS[c]}` })),
    keyOf: (r) => band(r.asset),
  },
  {
    id: "age",
    title: "By ruling year (IRS RULING, the year the IRS recognized the exemption)",
    note: "This is when the IRS ruled, not when the group was founded. Older rulings are not the same as older organizations that kept operating.",
    groups: [...AGE_GROUPS.map((g) => ({ id: g.id as string, label: g.label as string })), { id: AGE_UNKNOWN.id as string, label: AGE_UNKNOWN.label as string }],
    keyOf: (r) => ageGroup(r.ruling),
  },
  {
    id: "field",
    title: "By field (IRS NTEE code, first letter; our 14 groups)",
    note: "NTEE is the IRS's own classification of the main activity. A large share of organizations have no NTEE code.",
    groups: NTEE_ROLLUP.map((g) => ({ id: g.id, label: g.label })),
    keyOf: (r) => nteeRollup(r.ntee),
  },
  {
    id: "field-letter",
    title: "By NTEE first letter (all 26 plus none)",
    groups: [
      ...Object.entries(NTEE_LETTERS).map(([l, name]) => ({ id: l, label: `${l}: ${name}` })),
      { id: NTEE_NONE, label: "No NTEE code in the IRS file" },
    ],
    keyOf: (r) => nteeLetter(r.ntee),
  },
  {
    id: "subsection",
    title: "By tax-exempt type (IRS SUBSECTION)",
    groups: [
      ...Object.entries(SUBSECTION_LABELS).map(([c, label]) => ({ id: c, label })),
      { id: "other", label: "Other subsection codes" },
    ],
    keyOf: (r) => {
      const c = (r.subsection ?? "").trim();
      return c in SUBSECTION_LABELS ? c : "other";
    },
  },
  {
    id: "filing",
    title: "By filing requirement (IRS FILING_REQ_CD; our 4 groups)",
    groups: FILING_GROUPS.map((g) => ({ id: g, label: g })),
    keyOf: (r) => filingGroup(r.filing),
  },
];

export const MOVED_SPEC: Spec = {
  id: "moved",
  title: "Did the IRS address change between the Nov and Dec 2026 IRS files?",
  note: "Detection check. Confirmed needs the name AND an address detail to agree, so an organization that moved is easier to miss.",
  groups: [
    { id: "changed", label: "IRS street, city or ZIP changed" },
    { id: "same", label: "Address did not change" },
    { id: "new", label: "Not in the older file (cannot tell)" },
  ],
  keyOf: (r) => (r.addressChanged === null ? "new" : r.addressChanged ? "changed" : "same"),
};

export const SHARED_NAME_SPEC: Spec = {
  id: "shared-name",
  title: "Does another California organization have the exact same name?",
  note: "Detection check. When two organizations share a name the match cannot tell them apart, so it does not call either one Confirmed.",
  groups: [
    { id: "unique", label: "Name is unique in the IRS file" },
    { id: "shared", label: "Shares its name with at least one other organization" },
  ],
  keyOf: (r) => (r.sameNameCount > 1 ? "shared" : "unique"),
};
