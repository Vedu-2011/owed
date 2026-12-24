#!/usr/bin/env node
// Writes docs/gf/DEVPOST-FINAL-PACK.md: every Devpost field in order, paste-ready (gf10 job 190).
// Nothing is typed here that a data file already says: the tagline and About text come from docs/gf/DEVPOST.md (filled from the
// data by docs/gf/fill.ts), the gallery from docs/gf/GALLERY-CARDS.md, the disclosure from DEVPOST.md + DEVPOST-PASTE.md.
// Repo-relative paths in the About text (images, docs) become full GitHub links, because Devpost cannot open repo paths.
// Usage: node scripts/gf/final-pack.mjs [--check-links]   (--check-links fetches every link and writes the status into the pack)
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (rel) => readFileSync(path.join(ROOT, rel), "utf8");
const OUT = "docs/gf/DEVPOST-FINAL-PACK.md";
export const REPO = "https://github.com/Vedu-2011/owed";
// Files are linked on the gf branch: it is pushed and public, and it is what judges see until gf is merged into main.
export const BRANCH = "gf";
export const RAW = `https://raw.githubusercontent.com/Vedu-2011/owed/${BRANCH}/`;
export const BLOB = `${REPO}/blob/${BRANCH}/`;
export const VIDEO_SLOT = "https://youtu.be/pB50a5Devnc";
export const TAGLINE_MAX = 60;
// Devpost pages sit behind Cloudflare, which answers scripts with 403. They were opened in a real (Playwright) browser instead.
const BROWSER_ONLY = new Set(["https://devpost.com/software/owed-j7934s", "https://global-fintech-2026.devpost.com/"]);

// "Built with" tags: only tools Owed really uses, each with the file that proves it.
export const BUILT_WITH = [
  ["Next.js", "package.json next 16.5"],
  ["React", "package.json react 19.3"],
  ["TypeScript", "package.json typescript 5"],
  ["Tailwind CSS", "package.json tailwindcss 4.3"],
  ["shadcn/ui", "package.json shadcn; components/ui/"],
  ["Base UI", "package.json @base-ui/react; components/ui/button.tsx"],
  ["Zod", "package.json zod 4; lib/schema/"],
  ["MiniSearch", "package.json minisearch; lib/ui/search.ts"],
  ["GSAP", "package.json gsap; lib/motion/"],
  ["Lenis", "package.json lenis; lib/motion/run-home.ts"],
  ["three.js", "package.json three; components/three/"],
  ["React Three Fiber", "package.json @react-three/fiber; components/three/CheckScene.tsx"],
  ["drei", "package.json @react-three/drei; components/three/CheckScene.tsx"],
  ["Lucide", "package.json lucide-react; components/org/CopyMessage.tsx"],
  ["qrcode", "package.json qrcode; lib/ui/qr.ts"],
  ["DuckDB", "pipeline/load/controller.ts"],
  ["Parquet", "pipeline/orgs/load.mts"],
  ["Vitest", "package.json vitest 5"],
  ["Playwright", "package.json @playwright/test"],
  ["axe-core", "package.json @axe-core/playwright"],
  ["Vercel", "hosts owed-ashen.vercel.app"],
  ["Upstash Redis", "package.json @upstash/redis; lib/notus/redis.ts"],
  ["Chrome Extensions", "extension/ (load unpacked)"],
  ["Claude Code", "wrote the app code from my plans (disclosed)"],
  ["Codex", "tests/extension/; docs/gf/CODEX-EXT-REVIEW.md (disclosed)"],
];

export function section(md, heading) {
  const m = md.match(new RegExp(`^## ${heading}[^\\n]*\\n([\\s\\S]*?)(?=\\n## |(?![\\s\\S]))`, "m"));
  if (!m) throw new Error(`Cannot find "## ${heading}" in DEVPOST.md`);
  return m[1].trim();
}

/** Turns repo paths into links a judge can open: images -> raw GitHub files, docs -> GitHub pages. */
export function absolutize(text) {
  return text
    .replace(/!\[([^\]]*)\]\((docs\/[^)\s]+)\)/g, (_, alt, p) => `![${alt}](${RAW}${p})`)
    .replace(/(^|[\s(])((?:docs|public-data)\/[\w./-]+\.(?:md|csv|json|pdf))(?=[\s).,;]|$)/gm, (_, pre, p) => `${pre}${BLOB}${p}`);
}

/** Every http(s) link in the text, without trailing punctuation. */
export function links(text) {
  return [...new Set([...text.matchAll(/https?:\/\/[^\s)<>\]]+/g)].map((m) => m[0].replace(/[.,;:]+$/, "")))];
}

/** Gallery rows from GALLERY-CARDS.md, in upload order. */
export function gallery(md) {
  return md.split("\n").filter((l) => l.startsWith("| gallery-cards/")).map((l) => {
    const [, file, caption] = l.split("|").map((s) => s.trim());
    return { file: `docs/gf/${file}`, caption };
  });
}

async function status(url) {
  if (BROWSER_ONLY.has(url)) return "200 in a browser (Cloudflare blocks scripts)";
  // youtu.be answers 200 even for a video that does not exist; YouTube's oembed address does not.
  const target = url.startsWith("https://youtu.be/") ? `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(url)}` : url;
  try {
    const res = await fetch(target, { redirect: "follow", headers: { "user-agent": "Mozilla/5.0 (link check)" } });
    return String(res.status);
  } catch (e) {
    return `error: ${e.message}`;
  }
}

function runCheck(script) {
  try {
    const out = execFileSync("node", [script], { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
    return { ok: true, out };
  } catch (e) {
    return { ok: false, out: String(e.stdout ?? e.message) };
  }
}

export async function buildPack({ checkLinks = false } = {}) {
  const dp = read("docs/gf/DEVPOST.md");
  const paste = read("docs/gf/DEVPOST-PASTE.md");
  const name = section(dp, "Project name").split("\n")[0];
  const tagline = section(dp, "Tagline").split("\n")[0];
  if (tagline.length > TAGLINE_MAX) throw new Error(`Tagline is ${tagline.length} characters, over ${TAGLINE_MAX}`);
  const aboutRaw = dp.match(/-----\n([\s\S]*?)\n-----/)?.[1];
  if (!aboutRaw) throw new Error("No About text between ----- lines in DEVPOST.md");
  const about = absolutize(aboutRaw);
  // Plain-text boxes on the form do not render Markdown, so the bold markers are dropped there.
  const disclosure = section(about, "Disclosure").replace(/\n\nFull version:[\s\S]*$/, "").replace(/\*\*/g, "").trim();
  const aiBox = section(paste, "Field: AI disclosure").trim();
  const tryLinks = section(dp, "Try-it links");
  if (!tryLinks.includes(VIDEO_SLOT)) throw new Error(`The Try-it links in DEVPOST.md do not have the video link ${VIDEO_SLOT}`);
  const prizes = section(dp, "Prize picks");
  const cards = gallery(read("docs/gf/GALLERY-CARDS.md"));
  const missing = cards.filter((c) => !existsSync(path.join(ROOT, c.file))).map((c) => c.file);
  if (missing.length) throw new Error(`Gallery files missing: ${missing.join(", ")}`);
  const placeholders = [...about.matchAll(/\[VEDHANTH:[^\]]*\]/g)].map((m) => m[0]);

  const allLinks = links([about, tryLinks].join("\n")).concat(["https://global-fintech-2026.devpost.com/"]);
  const linkRows = [];
  for (const u of [...new Set(allLinks)]) linkRows.push(`| ${checkLinks ? await status(u) : "not run"} | ${u} |`);

  const total = runCheck("scripts/gf/total-check.mjs");
  const script = runCheck("scripts/video/script-check.mjs");
  const lastLine = (s) => s.trim().split("\n").filter((l) => !/Warning|Reparsing|add "type"|trace-warnings/.test(l)).pop();
  const fails = (s) => s.split("\n").filter((l) => l.startsWith("FAIL"));

  const judgeNotes = existsSync(path.join(ROOT, "docs/gf/FINAL-PACK-JUDGE-READ.md")) ? read("docs/gf/FINAL-PACK-JUDGE-READ.md").trim() : "(not written yet)";

  return [
    `# DEVPOST FINAL PACK — Owed for Global FinTech Innovation Challenge 2026`,
    ``,
    `Made by \`node scripts/gf/final-pack.mjs --check-links\` from docs/gf/DEVPOST.md (filled from the data files by docs/gf/fill.ts), docs/gf/GALLERY-CARDS.md and package.json. Do not edit by hand: fix the source file and re-run. Fields are in the order Devpost shows them. Submit only after Vedhanth says so (target Sat Dec 26, 12 PM PT; Devpost closes Dec 26, 11:45 PM PT; feature freeze Thu Dec 24, 8 PM PT).`,
    ``,
    `## Before you paste: what only Vedhanth can do`,
    placeholders.length
      ? `1. **Your "why" line.** The About text still has ${placeholders.map((p) => `\`${p}\``).join(", ")}. Write 1–2 true sentences (a real person + a number), or delete that line. Never paste the brackets.`
      : `1. **Your "why" line** is filled in, from your BUILD 4 ALL text. Read it once and check it sounds like you.`,
    `2. **Video.** Already on YouTube (unlisted, 2:17, your own voice). Just paste ${VIDEO_SLOT} into field 7; the Try-it links have it too.`,
    `3. **Production must match the pack (planner, before you paste).** owed-ashen.vercel.app still runs an older build than the gf branch (what differs: docs/gf/CLAIMS-AUDIT.md, "Production"). The About text and video show the newer site, so the merge + deploy has to land first. Then re-run \`node scripts/gf/final-pack.mjs --check-links\`.`,
    `4. **Optional prize: Most Secure Build (ArgosX).** Decided only by the ArgosX leaderboard. It needs a team account (yours, a parent's OK under 18) and a Pro scan started before Dec 26, 11:45 PM PT (scans take 60–90 min). Skip it if you don't want an account.`,
    ``,
    `## 1. Project name`,
    "```",
    name,
    "```",
    ``,
    `## 2. Elevator pitch / tagline (${tagline.length} of ${TAGLINE_MAX} characters)`,
    "```",
    tagline,
    "```",
    ``,
    `## 3. Thumbnail (project image)`,
    `Upload docs/gf/thumbnail.jpg (1500×1000; same picture as gallery card 1's number, top-left corner kept empty for Devpost's ribbon).`,
    ``,
    `## 4. About the project (${about.length} characters; paste everything between the two lines)`,
    `Pictures and doc links are full GitHub links on the \`${BRANCH}\` branch so they show on Devpost. Check the Devpost preview: every picture should appear.`,
    `-----`,
    about,
    `-----`,
    ``,
    `## 5. Built with (${BUILT_WITH.length} tags; type each and press Enter)`,
    "```",
    BUILT_WITH.map(([t]) => t).join(", "),
    "```",
    `Proof each one is really used: ${BUILT_WITH.map(([t, p]) => `${t} (${p})`).join(" · ")}.`,
    ``,
    `## 6. "Try it out" links`,
    tryLinks,
    ``,
    `## 7. Video demo link`,
    "```",
    VIDEO_SLOT,
    "```",
    ``,
    `## 8. Image gallery (${cards.length} files, upload in this order; paste each caption under its image)`,
    `Do not upload docs/gf/gallery/ (old raw screenshots) or docs/gf/writeup/ (those are inside the About text).`,
    ``,
    `| # | File | Caption |`,
    `|---|---|---|`,
    ...cards.map((c, i) => `| ${i + 1} | ${c.file} | ${c.caption} |`),
    ``,
    `## 9. Prize picks (submission form)`,
    prizes,
    `1st, 2nd and 3rd place are judged from every entry. Most Secure Build is not picked on Devpost (see "Before you paste" #4).`,
    ``,
    `## 10. Disclosure (the rules ask for pre-existing work, AI help and third-party resources)`,
    `Already inside the About text (last section). If the form has its own boxes, paste these:`,
    ``,
    `**Pre-existing work / what is new:**`,
    "```",
    disclosure,
    "```",
    ``,
    `**AI disclosure box:**`,
    "```",
    aiBox,
    "```",
    ``,
    `## 11. Checks (run when this file was made)`,
    `- scripts/gf/total-check.mjs: ${total.ok ? "PASS" : "FAIL"} — ${lastLine(total.out)}${fails(total.out).length ? `\n  ${fails(total.out).join("\n  ")}` : ""}`,
    `- scripts/video/script-check.mjs: ${script.ok ? "PASS" : "FAIL"} — ${lastLine(script.out)}${fails(script.out).length ? `\n  ${fails(script.out).join("\n  ")}` : ""}`,
    `- Links (${checkLinks ? "fetched now" : "not fetched; run with --check-links"}):`,
    ``,
    `| Status | Link |`,
    `|---|---|`,
    ...linkRows,
    ``,
    `## 12. Read top to bottom as a judge`,
    judgeNotes,
    ``,
  ].join("\n");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const pack = await buildPack({ checkLinks: process.argv.includes("--check-links") });
  writeFileSync(path.join(ROOT, OUT), pack);
  if (/\[VEDHANTH:/.test(pack.split("-----\n")[1] ?? "")) console.error("WARNING: the About text still has a [VEDHANTH: ...] placeholder. Fill it or delete it before pasting.");
  console.log(`wrote ${OUT}`);
}
