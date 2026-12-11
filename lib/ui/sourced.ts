// Outside facts shown on the home page. Each one is copied word for word from docs/SOURCES.md, and a test
// checks that SOURCES.md still holds the exact words and link. These are the State's numbers, never Owed's.
export const STATE_TOTAL_QUOTE = {
  text: "more than $15 billion in unclaimed property, representing over 84 million individual properties",
  url: "https://patch.com/california/across-ca/ca-has-15-billion-unclaimed-property-could-some-it-be-yours",
} as const;

/** The Controller's own search, where anyone can look up and claim for free. */
export const STATE_SEARCH_URL = "https://claimit.ca.gov/";
