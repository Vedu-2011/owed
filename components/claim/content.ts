// Words for the /claim page. Every fact here comes from docs/CLAIM.md, and every link is listed in docs/SOURCES.md
// (tests/claim checks both). Checked against the State's pages on Dec 5, 2026.

export interface SourceLink {
  label: string;
  href: string;
}

export interface ClaimStep {
  title: string;
  body: readonly string[];
}

/** Every word the /claim page shows. en.ts-style content lives below; es.ts has the same keys. */
export interface ClaimStrings {
  title: string;
  description: string;
  h1: string;
  intro: string;
  stepsHeading: string;
  stepsLabel: string;
  stepWord: string;
  needsHeading: string;
  needs: readonly string[];
  needsNote: string;
  goodHeading: string;
  good: readonly string[];
  steps: readonly ClaimStep[];
  claimitHome: SourceLink;
  sourcesHeading: string;
  sourcesIntro: string;
  sources: readonly SourceLink[];
  /** The print button, and what printing gives you. */
  printLabel: string;
  printHint: string;
}

export const CHECKED_ON = "December 5, 2026";

export const CLAIMIT_HOME: SourceLink = {
  label: "Go to ClaimIt, the State's claim site",
  href: "https://claimit.ca.gov/",
};

export const INTRO =
  "If the State of California is holding money for your charity, PTA or club, you can get it back on the State's own website. It's free, and it takes three steps.";

export const STEPS: readonly ClaimStep[] = [
  {
    title: "Find it",
    body: [
      "Go to ClaimIt, the State's site, and type your group's name.",
      "Add your city or ZIP code to make the list shorter.",
      "Click CLAIM next to each item that belongs to your group. Then click CONTINUE TO FILE CLAIM.",
    ],
  },
  {
    title: "File the claim",
    body: [
      "Check that only your group's items are picked, then click FILE CLAIM.",
      "Pick the claim type “Business.”",
      "Type in your group's name and the address where it gets mail today. The check is mailed there.",
      "Sign online and send it. Write down your claim number.",
    ],
  },
  {
    title: "Send the papers",
    body: [
      "The State emails you a form. It lists the papers your claim needs.",
      "Upload them on ClaimIt, or mail them.",
      "Use your claim number to check on your claim any time.",
    ],
  },
];

export const NEEDS: readonly string[] = [
  "A person who is allowed to sign for your group, like an officer.",
  "That person's photo ID, like a driver's license.",
  "Papers that show this person can sign for the group, like a board resolution or the group's latest Statement of Information from the Secretary of State.",
  "Proof of your group's tax ID number (EIN), like the IRS letter that gave it to you. Tax returns and W-9 forms don't count for this.",
  "Proof of your group's address today, like a utility bill or a bank statement.",
  "Proof that your group used the address the State has on file. If you moved, that is your old address.",
];

export const NEEDS_NOTE =
  "This list helps you get ready. The State's email tells you the exact papers for your claim. Some claims also need a notary. Do what the State's form says.";

export const GOOD_TO_KNOW: readonly string[] = [
  "There is no deadline. You can claim at any time.",
  "Once the State has all your papers, it can take up to 180 days to decide. The money comes as a check in the mail.",
  "Having the same name is not enough. Different groups can share a name, so the State asks for proof.",
  "Some companies offer to claim it for you and keep part of the money. You don't need them.",
];

export const SOURCES: readonly SourceLink[] = [
  { label: "ClaimIt: how to search", href: "https://claimit.ca.gov/app/claim/how-to-search" },
  { label: "ClaimIt: how to file a claim", href: "https://claimit.ca.gov/app/claim/how-to-submit" },
  { label: "ClaimIt: how to send papers", href: "https://claimit.ca.gov/app/claim/how-to-complete" },
  { label: "ClaimIt: how to check your claim", href: "https://claimit.ca.gov/app/claim/how-to-track" },
  { label: "ClaimIt: questions about claiming", href: "https://claimit.ca.gov/app/faq-claim" },
  { label: "ClaimIt: about paid finders", href: "https://claimit.ca.gov/app/investigator" },
  {
    label: "State Controller: claim filing instructions",
    href: "https://www.sco.ca.gov/upd_claim_property_filing_instruction.html",
  },
  {
    label: "State Controller: filing for a business or nonprofit",
    href: "https://www.sco.ca.gov/upd_claim_filinginstr_business.html",
  },
];

export const CLAIM_EN: ClaimStrings = {
  title: "How to claim your group's money",
  description: "Three free steps to claim money the State of California is holding for your charity, PTA or club.",
  h1: "How to get your group's money back",
  intro: INTRO,
  stepsHeading: "Three steps",
  stepsLabel: "Three steps",
  stepWord: "Step",
  needsHeading: "What you'll need",
  needs: NEEDS,
  needsNote: NEEDS_NOTE,
  goodHeading: "Good to know",
  good: GOOD_TO_KNOW,
  steps: STEPS,
  claimitHome: CLAIMIT_HOME,
  sourcesHeading: "Where this comes from",
  sourcesIntro: `We read these State pages on ${CHECKED_ON}. If the State's site says something different, follow the State.`,
  sources: SOURCES,
  printLabel: "Print this checklist",
  printHint: "One page with the steps and a box to tick for each thing you need. Bring it to your board meeting.",
};
