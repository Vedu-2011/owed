// Words for /method. Numbers come from facts.ts (checked against the notes files by tests/method) and bench.ts.
import {
  CONTROLLER_FACTS as C,
  CONTROLLER_URL,
  CONTROLLER_ZIP_URL,
  IRS_FACTS as I,
  IRS_LIST_URL,
  IRS_URL,
  PLAN_FACTS as P,
} from "./facts";

export interface Link {
  label: string;
  href: string;
}
export interface FileCard {
  title: string;
  who: string;
  rows: readonly { label: string; value: string }[];
  links: readonly Link[];
}
export interface Tier {
  name: string;
  line: string;
  counts: string;
}

export interface LawNote {
  heading: string;
  paragraphs: readonly string[];
  links: readonly Link[];
  why: string;
  whySlot: string;
  expertHeading: string;
  quote: string;
  credit: string;
  disclaimer: string;
  changed: string;
}

export const LAW_LINKS: readonly Link[] = [
  { label: "California Code of Civil Procedure §1500, the name of the law (leginfo.legislature.ca.gov)", href: "https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=CCP&sectionNum=1500" },
  { label: "California Code of Civil Procedure §1501, the definitions (leginfo.legislature.ca.gov)", href: "https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=CCP&sectionNum=1501" },
  { label: "Uniform Law Commission: Unclaimed Property Act, Revised", href: "https://www.uniformlaws.org/committees/community-home?CommunityKey=4b7c796a-f158-47bc-b5b1-f3f9a6e404fa" },
  { label: "NAUPA (unclaimed.org): state programs, California", href: "https://www.unclaimed.org/" },
];

export interface MethodStrings {
  title: string;
  description: string;
  h1: string;
  intro: string;
  filesHeading: string;
  filesIntro: string;
  files: readonly FileCard[];
  howHeading: string;
  howSteps: readonly string[];
  howLink: Link;
  tiersHeading: string;
  tiers: readonly Tier[];
  notHeading: string;
  notItems: readonly string[];
  benchHeading: string;
  benchIntro: string;
  benchPending: string;
  benchResult: (r: { right: number; shown: number; accuracy: string; pairs: number; date: string; set: string }) => string;
  benchContext: (c: { agreement: string; low: string; high: string; beforeFix: boolean; freshAbove: boolean }) => string;
  freshHeading: string;
  freshIntro: (f: { confirmedShown: number; likelyShown: number; date: string; confirmedTotal: number }) => string;
  freshConfirmed: (c: { shown: number; right: number; different: number; cantTell: number; percent: string; low: string; high: string; strict: string }) => string;
  freshLikely: (c: { shown: number; right: number; different: number; cantTell: number; percent: string; low: string; high: string }) => string;
  freshAgreement: (f: { pairs: number; agreement: string }) => string;
  freshLimit: string;
  freshMissesHeading: string;
  streetFoldLine: (f: { date: string; newConfirmed: number; checked: number; same: number; different: number; cantTell: number; reviewers: number; freshShown: number; freshRight: number; freshDifferent: number }) => string;
  previousHeading: string;
  benchMissesHeading: string;
  benchNoMisses: string;
  benchMiss: (m: { id: string; ourTier: string; label: string }) => string;
  tierNames: Record<"confirmed" | "likely" | "cant_tell", string>;
  labelNames: Record<"same" | "different" | "cant_tell", string>;
  limitsHeading: string;
  limits: readonly string[];
  creditsHeading: string;
  creditsIntro: string;
  creditsBuilt: string;
  creditsNote: string;
  creditUse: string;
  creditLicense: string;
  groupTitles: Record<string, string>;
  claimLink: Link;
  researchLink: Link;
  switchLink: Link;
  safetyLine: string;
  law: LawNote;
}

export const METHOD_EN: MethodStrings = {
  title: "How Owed works and what it leaves out",
  description: "The two public files Owed reads, how it matches names, what it does not count, the honest test, and every credit.",
  h1: "How Owed works, and what it leaves out",
  intro:
    "Owed compares two public lists: money the State of California is holding, and groups the IRS knows about. Everything below says where a number came from and when.",
  filesHeading: "The two files",
  filesIntro: "Both files are public. Owed adds the numbers up with code, never by hand.",
  files: [
    {
      title: "State Controller: unclaimed property, $500 and up",
      who: "California State Controller's Office",
      rows: [
        { label: "File date", value: C.snapshot.value },
        { label: "Downloaded", value: C.downloaded.value },
        { label: "ZIP file size", value: `${C.bytes.value} bytes` },
        { label: "Owner rows", value: C.ownerRows.value },
        { label: "Different properties", value: C.properties.value },
        { label: "Rows that look like a group (not a person)", value: C.orgRows.value },
        { label: "Properties with a group-looking owner", value: C.orgProperties.value },
      ],
      links: [
        { label: "State Controller download page", href: CONTROLLER_URL },
        { label: "The $500-and-up file", href: CONTROLLER_ZIP_URL },
      ],
    },
    {
      title: "IRS list of California tax-exempt groups",
      who: "Internal Revenue Service",
      rows: [
        { label: "IRS posted it", value: I.posted.value },
        { label: "Downloaded", value: I.downloaded.value },
        { label: "File size", value: `${I.bytes.value} bytes` },
        { label: "Groups (rows)", value: I.rows.value },
      ],
      links: [
        { label: "The California file", href: IRS_URL },
        { label: "IRS page about the list", href: IRS_LIST_URL },
      ],
    },
  ],
  howHeading: "How matching works",
  howSteps: [
    "Tidy both names: small letters, no punctuation, short forms spelled out (PTA becomes parent teacher association).",
    "Compare the tidy names, word by word and letter by letter, and give a score from 0 to 100.",
    "Check the place: the city must match, and so must the ZIP code or the street. If both records have a city, ZIP or street and they differ, it is not Confirmed.",
    "Make sure there is one clear best match, not two groups that look the same.",
  ],
  howLink: { label: "Try it yourself on the How page", href: "/how" },
  tiersHeading: "The three tiers",
  tiers: [
    {
      name: "Confirmed",
      line: "The tidy names match exactly, the city matches, the ZIP code or the street matches, nothing disagrees, and there is one clear best match.",
      counts: "Counted in the headline. It is the only tier that is.",
    },
    {
      name: "Likely",
      line: `The names are very close (a score of ${P.nameScore.value} or more out of 100), the city matches, and the best match beats the next one by at least ${P.lead.value} points.`,
      counts: "Shown as uncertain. Never counted.",
    },
    {
      name: "Can't tell",
      line: "Anything else: a missing city, no matching ZIP or street, a name many groups share, two close candidates, or places that disagree. The computer will not guess.",
      counts: "Never counted.",
    },
  ],
  notHeading: "What is not included",
  notItems: [
    "People. Owed only looks at groups. A name that looks like a person is left out, and a test checks this.",
    "School districts and other government agencies. The State handles those itself.",
    "Other states. The big number is California only. Oklahoma has its own page and is never added in.",
    "Smaller amounts. Only the State's “$500 and up” file is used.",
    "The State file's second money number, “current cash balance.” I could not find an official State meaning for it, so it is not shown or added. Owed shows the amount the State says was reported.",
    "Properties that already have a paid claim. Owed does not count them in any total.",
  ],
  benchHeading: "The honest test",
  benchIntro: `Before tuning anything, ${P.benchPairs.value} name pairs were picked at random. Two blind Claude reviewers (not a person) label each pair: same group, different group, or can't tell. The goal: when Owed says Confirmed, it is right at least ${P.benchTarget.value} times in 100 on pairs it has never been tuned on. Every miss is listed.`,
  benchPending: "The full result is not on this page yet. Two blind Claude reviewers (not a person) labeled 300 pairs. On the 200 I scored once, 11 of 13 Confirmed matches were right. That is a small sample, so it is not a rate for the whole State.",
  benchResult: (r) =>
    `On the ${r.set} set (${r.pairs} pairs, scored ${r.date}), Owed said Confirmed ${r.shown} times and was right ${r.right} times: ${r.accuracy}.`,
  benchContext: (c) =>
    `Across all 300 pairs the two reviewers agreed on ${c.agreement}; when they disagreed, the pair counts as can't tell. Because only a few pairs were Confirmed, the 95% range for the Confirmed rate is ${c.low} to ${c.high}. These pairs were picked evenly across name-score bands, so this is not a statewide rate. It is below the goal above, and the misses are listed below.${c.beforeFix ? ` This score was taken before a fix to how a school's name on a student club's record is matched. ${c.freshAbove ? "These same pairs were not scored again; the new test above uses new pairs." : "The test was not run again."}` : ""}`,
  freshHeading: "New test, after the fix",
  freshIntro: (f) => `After the fix I made a second test on the final match. ${f.confirmedShown} of the ${f.confirmedTotal} Confirmed properties at the time were drawn at random with a fixed seed (written down before any label), none from the first test. Only ${f.likelyShown} Likely properties were left to draw, because the rest were already in the first test, so that group is small and not a random sample of all Likely. Two new blind Claude reviewers (not a person) labeled each pair. Scored once on ${f.date}, and I changed no rule afterward.`,
  freshConfirmed: (c) => `Confirmed: ${c.right} of ${c.shown} pairs were the same group (${c.strict}%). ${c.different} were a different group, and the reviewers could not call ${c.cantTell}. Counting only the pairs they could call, ${c.percent}% were right (95% range ${c.low}% to ${c.high}%).`,
  freshLikely: (c) => `Likely: ${c.shown} pairs. ${c.right} were the same group, ${c.different} a different group, and ${c.cantTell} could not be called. Counting only the pairs they could call, ${c.percent}% were right (95% range ${c.low}% to ${c.high}%). Likely only means probably.`,
  freshAgreement: (f) => `The two reviewers agreed on ${f.agreement} of the ${f.pairs} pairs; when they disagreed, the pair counts as can't tell.`,
  freshLimit: "The reviewers read names, city and ZIP only, and both are AI, so they may share blind spots. A person's check would be better. This is a random sample of Confirmed properties, but it is still a sample, not a check of every match.",
  freshMissesHeading: "Misses in the new test",
  streetFoldLine: (f) => `Street fold (${f.date}): the matcher now treats AVENUE and AVE, zeros before a house number, a suite or unit number, and a street name that was cut off as the same address. That moved ${f.newConfirmed} more properties up to Confirmed. ${f.reviewers === 1 ? "A blind Claude reviewer" : `${f.reviewers} blind Claude reviewers`} (not a person), each alone, checked ${f.checked} of them drawn at random: ${f.same} same group, ${f.different} different, ${f.cantTell} could not be called. Scoring the new test above again with the new rule, Confirmed stayed at ${f.freshRight} of ${f.freshShown} the same group, ${f.freshDifferent} different.`,
  previousHeading: "Earlier test, before the fix",
  benchMissesHeading: "Every miss",
  benchNoMisses: "No misses.",
  benchMiss: (m) => `Pair ${m.id}: Owed said ${m.ourTier}; the label says ${m.label}.`,
  tierNames: { confirmed: "Confirmed", likely: "Likely", cant_tell: "Can't tell" },
  labelNames: { same: "same group", different: "different group", cant_tell: "can't tell" },
  limitsHeading: "Limits",
  limits: [
    "Confirmed means the two records strongly point to the same group. It does not mean the group owns the money. Only the State decides a claim.",
    "The files are snapshots from the dates above. Money can be claimed or move after that.",
    "The IRS list can include groups that have closed. A listing is not proof a group still runs.",
    "Different groups can share a name. When the computer cannot tell, it says so.",
    "The tests are small, and AI reviewers labeled the pairs, not a person.",
  ],
  creditsHeading: "Credits",
  creditsIntro: "Every library, tool, service, dataset and AI tool used. The list is read from the project's credits file.",
  creditsBuilt: "What I built myself",
  creditsNote: "The Spanish pages were translated by AI and checked by code tests only, not by a person who speaks Spanish.",
  creditUse: "Used for",
  creditLicense: "License",
  groupTitles: { Libraries: "Libraries", "Services and tools": "Services and tools", Data: "Data", "AI tools": "AI tools" },
  claimLink: { label: "How to claim your group's money", href: "/claim" },
  researchLink: { label: "For researchers: the data, accuracy ranges and downloads", href: "/research" },
  switchLink: { label: "Leer en español", href: "/es/method" },
  law: {
    heading: "What the law says",
    paragraphs: [
      "A law professor asked me a fair question: why only nonprofits? He said the state should handle a nonprofit's unclaimed property the same way it handles anyone's, and that it is limited to what the statute says.",
      "California's rules are in its Unclaimed Property Law, Code of Civil Procedure section 1500 and the sections after it. The Uniform Law Commission publishes model laws on this topic (a Revised act, and earlier ones from 1995 and 1981). Its page does not say which states passed one. NAUPA's California entry only points to the State Controller's program.",
      "I read the statute text on Dec 22, 2026. Section 1500 says: \u201CThis chapter may be cited as the Unclaimed Property Law.\u201D Section 1501 defines \u201COwner\u201D as \u201Ca depositor in case of a deposit, a beneficiary in case of a trust, or creditor, claimant, or payee in case of other choses in action, or any person having a legal or equitable interest in property subject to this chapter, or their legal representative.\u201D It defines \u201CPerson\u201D as \u201Cany individual, business association, government or governmental subdivision or agency, two or more persons having a joint or common interest, or any other legal or commercial entity.\u201D And a \u201Cbusiness association\u201D includes a corporation or partnership \u201Cwhether or not for profit.\u201D",
      "Nothing in these definitions sets nonprofits apart. The law covers every owner the same way, which matches Professor Orth's point. I did not check whether California based its law on a Uniform Act. Read the sections yourself with the links below.",
    ],
    links: LAW_LINKS,
    why: "Why Owed looks at nonprofits: it was my choice of whose lost money to help find. It is not a claim that the law treats nonprofits differently.",
    // Vedhanth's "why I built this" line, from his BUILD 4 ALL write-up (docs/DEVPOST.md, Inspiration). The $15 billion is the State's number (docs/SOURCES.md).
    whySlot: "Why I built it: in November 2026 I read that California is holding more than $15 billion in unclaimed property (the State's number), some of it owed to groups like food banks and children's hospitals, and I wondered if one person with a laptop could check the State's list for every nonprofit in California. So I built Owed to find nonprofits' money, show the proof and give the treasurer a free claim kit.",
    expertHeading: "What a law professor told me",
    quote: "\u201CThe state should handle their unclaimed property the same way it handles unclaimed property belonging to anyone. What the state does should be limited to what the relevant statute says.\u201D",
    credit: "John V. Orth, William Rand Kenan, Jr. Professor of Law (emeritus), University of North Carolina. Email, Dec 22, 2026; he said I may quote him.",
    disclaimer: "He did not review or endorse Owed. He wrote that he is not qualified to evaluate my search.",
    changed: "What I changed: I added this note, and I show the law links so you can check the rules yourself.",
  },
  safetyLine: "Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone to claim.",
};
