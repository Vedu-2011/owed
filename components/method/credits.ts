// Turns docs/CREDITS.md into lists for the page, so the credits are never retyped.
import { readFileSync } from "node:fs";
import path from "node:path";

export interface CreditItem {
  name: string;
  use: string;
  license?: string;
}
export interface CreditGroup {
  title: string;
  items: CreditItem[];
}
export interface Credits {
  built: string;
  groups: CreditGroup[];
}

export const CREDITS_PATH = path.join(process.cwd(), "docs", "CREDITS.md");

export function parseCredits(md: string): Credits {
  const groups: CreditGroup[] = [];
  let built = "";
  let current: { title: string; lines: string[] } | null = null;
  const sections: { title: string; lines: string[] }[] = [];
  for (const line of md.split("\n")) {
    const h = /^## (.+)$/.exec(line);
    if (h) {
      current = { title: h[1].replace(/\s*\(.*\)\s*$/, "").trim(), lines: [] };
      sections.push(current);
    } else if (current) current.lines.push(line);
  }
  for (const s of sections) {
    if (s.title === "What I built myself") {
      built = s.lines.filter((l) => l.trim()).join(" ").trim();
      continue;
    }
    const items: CreditItem[] = [];
    for (const l of s.lines) {
      if (l.startsWith("|")) {
        const cells = l.split("|").slice(1, -1).map((c) => c.trim());
        if (cells.length < 2 || /^-+$/.test(cells[0].replaceAll(":", "")) || cells[0] === "Library" || cells[0] === "Tool") continue;
        items.push({ name: cells[0], use: cells[1], license: cells[2] });
      } else if (l.startsWith("- ")) {
        items.push({ name: l.slice(2).replaceAll("`", "").trim(), use: "" });
      } else if (/^\s+\S/.test(l) && items.length && !items[items.length - 1].use) {
        const last = items[items.length - 1];
        items[items.length - 1] = { ...last, name: `${last.name} ${l.replaceAll("`", "").trim()}` };
      }
    }
    if (items.length) groups.push({ title: s.title, items });
  }
  return { built, groups };
}

export function loadCredits(file: string = CREDITS_PATH): Credits {
  return parseCredits(readFileSync(file, "utf8"));
}
