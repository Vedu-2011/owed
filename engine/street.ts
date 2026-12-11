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
// A unit id is a short number or letter ("4", "101", "c", "4b", "a2"). Anything else after a unit word is a street word.
const UNIT_ID = /^(?:[a-z]?\d+[a-z]?|[a-z])$/;
const DIRECTIONS = new Set(["n", "s", "e", "w", "ne", "nw", "se", "sw", "north", "south", "east", "west", "northeast", "northwest", "southeast", "southwest"]);
// A street word cut short ("boulevar") must keep at least this many letters, so "park" never matches "parkway".
const MIN_CUT_WORD_CHARS = 5;

// `text` has suffixes/directions abbreviated; `raw` keeps the words as written (a cut-off word like "boulevar" only lines up there).
// `unit` is the unit part that was dropped ("" when none), so two different units at one address stay a conflict.
export type FoldedStreet = { text: string; raw: string; house: string | null; unit: string };

export function foldStreet(base: string | null): FoldedStreet | null {
  if (!base) return null;
  let tokens = base.split(" ").filter(Boolean);
  // Position 2+ so "100 Space Park Way" keeps its street word; the id after the word must be short and look like an id.
  const unitAt = tokens.findIndex((token, index) => index >= 2 && UNIT_WORDS.has(token)
    && tokens.length - index - 1 >= 1 && tokens.length - index - 1 <= MAX_UNIT_TOKENS
    && tokens.slice(index + 1).every((id) => UNIT_ID.test(id)));
  const unit = unitAt > 0 ? tokens.slice(unitAt).join(" ") : "";
  if (unitAt > 0) tokens = tokens.slice(0, unitAt);
  const unzeroed = tokens.map((token, index) =>
    index === 0 && /^\d+$/.test(token) ? token.replace(/^0+(?=\d)/, "") : token);
  const house = /^\d/.test(unzeroed[0] ?? "") ? unzeroed[0] : null;
  return {
    text: unzeroed.map((token) => SUFFIXES.get(token) ?? token).join(" "),
    raw: unzeroed.join(" "),
    house,
    unit,
  };
}

/** True when the two streets are the same street after folding spelling, or one is a cut-off copy of the other. */
export function foldedStreetsAgree(left: FoldedStreet, right: FoldedStreet): boolean {
  if (left.unit && right.unit && left.unit !== right.unit) return false;
  if (left.text === right.text) return true;
  if (!left.house || left.house !== right.house) return false;
  return cutOff(left.text, right.text) || cutOff(left.raw, right.raw);
}

const isSuffixWord = (token: string): boolean => SUFFIXES.has(token) && !DIRECTIONS.has(token);

// Word by word: the shorter street lost its tail ("1234 main" vs "1234 main street": only street words follow), or its last
// word was cut short and the full word is a street word ("boulevar" vs "boulevard"). "elm" vs "elmwood dr" is NOT a cut-off.
function cutOff(a: string, b: string): boolean {
  const [short, long] = a.length <= b.length ? [a, b] : [b, a];
  if (short.length < MIN_CUT_OFF_CHARS) return false;
  const s = short.split(" ");
  const l = long.split(" ");
  if (s.length < 2 || s.length > l.length) return false;
  const last = s.length - 1;
  if (!s.slice(0, last).every((token, index) => token === l[index])) return false;
  if (s[last] === l[last]) return l.length > s.length && l.slice(s.length).every(isSuffixWord);
  return l.length === s.length && isSuffixWord(l[last]) && s[last].length >= MIN_CUT_WORD_CHARS && l[last].startsWith(s[last]);
}

/** The id part of a unit the fold dropped ("rm 101" gives "101"), so it can be compared with a unit the normalizer already pulled out. */
export function foldedUnitId(folded: FoldedStreet | null): string | null {
  const id = folded?.unit.split(" ").slice(1).join(" ");
  return id ? id : null;
}
