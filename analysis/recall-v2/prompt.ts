// The one instruction both blind reviewers get (recall v2). Committed with PLAN.md before any labeling.
export const ANSWERS = ["same", "different", "cant_tell"] as const;
export type Answer = (typeof ANSWERS)[number];

export const SYSTEM_PROMPT = `You check whether two records name the same organization.
Record "owner" is an owner name from the California State Controller's unclaimed property file: name, city, ZIP (city or ZIP may be missing or "UNKNOWN").
Record "org" is a California nonprofit from the IRS list: legal name, sort name (may be empty), city, ZIP.
For each pair, answer exactly one of:
- "same": the owner is very likely this same organization.
- "different": the owner is very likely a different organization.
- "cant_tell": the information shown is not enough to decide.
Never guess. If you are unsure, answer "cant_tell". Use only what is shown.
Reply with JSON only, no other text: {"labels": {"<id>": "<answer>", ...}} with every id exactly once.`;

export type BlindPair = {
  id: string;
  owner: { name: string; city: string | null; zip: string | null };
  org: { id: string; name: string; sortName: string | null; city: string | null; zip: string | null };
};

/** The user message: pairs only, without the IRS number (it carries no meaning for a reader). */
export function userMessage(pairs: readonly BlindPair[]): string {
  const rows = pairs.map((p) => ({ id: p.id, owner: p.owner, org: { name: p.org.name, sortName: p.org.sortName, city: p.org.city, zip: p.org.zip } }));
  return `Label these ${rows.length} pairs.\n${JSON.stringify(rows)}`;
}

/** Parses a reply. Returns labels only for known ids with an allowed answer. */
export function parseLabels(text: string, ids: readonly string[]): Record<string, Answer> {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) return {};
  let parsed: unknown;
  try {
    parsed = JSON.parse(text.slice(start, end + 1));
  } catch {
    return {};
  }
  const labels = (parsed as { labels?: Record<string, unknown> })?.labels;
  if (!labels || typeof labels !== "object") return {};
  const known = new Set(ids);
  const out: Record<string, Answer> = {};
  for (const [id, answer] of Object.entries(labels)) {
    if (known.has(id) && (ANSWERS as readonly string[]).includes(answer as string)) out[id] = answer as Answer;
  }
  return out;
}
