// Street spelling fold (job KK). Only ever removes a "different street" flag; it never adds one.
// Both sides go through the same function, so equal text stays equal.

const SUFFIXES: ReadonlyMap<string, string> = new Map([
  ["avenue", "ave"], ["av", "ave"], ["aven", "ave"], ["ave", "ave"],
  ["street", "st"], ["str", "st"], ["st", "st"],
  ["boulevard", "blvd"], ["boul", "blvd"], ["blvd", "blvd"],
  ["drive", "dr"], ["dr", "dr"],
  ["road", "rd"], ["rd", "rd"],
  ["lane", "ln"], ["ln", "ln"],
  ["court", "ct"], ["ct", "ct"],
  ["circle", "cir"], ["cir", "cir"],
  ["place", "pl"], ["pl", "pl"],
  ["parkway", "pkwy"], ["pkwy", "pkwy"], ["pky", "pkwy"],
  ["highway", "hwy"], ["hwy", "hwy"],
  ["terrace", "ter"], ["ter", "ter"],
  ["square", "sq"], ["sq", "sq"],
  ["trail", "trl"], ["trl", "trl"],
  ["plaza", "plz"], ["plz", "plz"],
  ["expressway", "expy"], ["expy", "expy"],
  ["north", "n"], ["south", "s"], ["east", "e"], ["west", "w"],
  ["northeast", "ne"], ["northwest", "nw"], ["southeast", "se"], ["southwest", "sw"],
]);

// Words that start a unit part ("... ste 4", "... bldg c"). Only cut when a short unit id follows.
const UNIT_WORDS = new Set([
  "suite", "ste", "unit", "apt", "apartment", "bldg", "building", "fl", "floor", "rm", "room", "spc", "space", "lot", "trlr",
]);
const MAX_UNIT_TOKENS = 2;
const MIN_CUT_OFF_CHARS = 8;

// `text` has suffixes/directions abbreviated; `raw` keeps the words as written (a cut-off word like "boulevar" only lines up there).
export type FoldedStreet = { text: string; raw: string; house: string | null };

export function foldStreet(base: string | null): FoldedStreet | null {
  if (!base) return null;
  let tokens = base.split(" ").filter(Boolean);
  // Position 2+ so "100 Space Park Way" keeps its street word; the id after the word must be short.
  const unitAt = tokens.findIndex((token, index) => index >= 2 && UNIT_WORDS.has(token)
    && tokens.length - index - 1 >= 1 && tokens.length - index - 1 <= MAX_UNIT_TOKENS);
  if (unitAt > 0) tokens = tokens.slice(0, unitAt);
  const unzeroed = tokens.map((token, index) =>
    index === 0 && /^\d+$/.test(token) ? token.replace(/^0+(?=\d)/, "") : token);
  const house = /^\d/.test(unzeroed[0] ?? "") ? unzeroed[0] : null;
  return {
    text: unzeroed.map((token) => SUFFIXES.get(token) ?? token).join(" "),
    raw: unzeroed.join(" "),
    house,
  };
}

/** True when the two streets are the same street after folding spelling, or one is a cut-off copy of the other. */
export function foldedStreetsAgree(left: FoldedStreet, right: FoldedStreet): boolean {
  if (left.text === right.text) return true;
  if (!left.house || left.house !== right.house) return false;
  return cutOff(left.text, right.text) || cutOff(left.raw, right.raw);
}

function cutOff(a: string, b: string): boolean {
  const [short, long] = a.length <= b.length ? [a, b] : [b, a];
  return short.length >= MIN_CUT_OFF_CHARS && long.startsWith(short);
}
