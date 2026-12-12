// Made-up starting examples for /how. Every name, town and ZIP here is invented.
import type { HowRecord, HowTier } from "./walkthrough";

export type HowExample = { label: string; expected: HowTier; left: HowRecord; right: HowRecord };

export const HOW_EXAMPLES: readonly HowExample[] = [
  {
    label: "Short form",
    expected: "confirmed",
    left: { name: "The Moon Moth PTA", city: "Juniper Hollow", zip: "00001" },
    right: { name: "Moon Moth Parent Teacher Association", city: "Juniper Hollow", zip: "00001" },
  },
  {
    label: "Small typo",
    expected: "likely",
    left: { name: "Little Pinwheel Hollow Kids Reading Club", city: "Wrenfield", zip: "" },
    right: { name: "Little Pinwheel Hollow Kid Reading Club", city: "Wrenfield", zip: "00011" },
  },
  {
    label: "Too common",
    expected: "cant_tell",
    left: { name: "Parent Teacher Association", city: "Candlewick", zip: "00023" },
    right: { name: "Parent Teacher Association", city: "Thistle Cove", zip: "00023" },
  },
];
