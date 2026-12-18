// Who held the money: keyword rules on the holder's name (the company or office that reported the property to the State).
// First rule that matches wins, in this order. Whole words only ("BANKERS" is not "BANK"). Written in docs/DATA-NOTES.md.
export const HOLDER_KINDS = ["bank", "insurance", "payroll_vendor", "government", "other"] as const;
export type HolderKind = (typeof HOLDER_KINDS)[number];

const RULES: { kind: Exclude<HolderKind, "other">; words: RegExp }[] = [
  { kind: "bank", words: /\b(?:BANK|BANKS|CREDIT UNION|CREDIT UNIONS)\b/i },
  { kind: "insurance", words: /\b(?:INSURANCE|LIFE|MUTUAL|ASSURANCE)\b/i },
  { kind: "payroll_vendor", words: /\b(?:PAYROLL|ADP|VENDOR|VENDORS)\b/i },
  { kind: "government", words: /\b(?:STATE OF|COUNTY OF|CITY OF|DISTRICT)\b/i },
];

export function holderKind(holderName: string): HolderKind {
  for (const rule of RULES) if (rule.words.test(holderName)) return rule.kind;
  return "other";
}
