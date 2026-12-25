// The privacy page makes promises about the code. These tests read the code, so a change that breaks a promise fails here.
import { readdirSync, readFileSync } from "node:fs";
import { UI_EN, UI_ES } from "@/lib/ui/strings";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PRIVACY_EN, PRIVACY_ES, ISSUES_URL } from "@/components/privacy/content";
import { PrivacyPage } from "@/components/privacy/PrivacyPage";
import { switchHref } from "@/components/site-header";

const root = process.cwd();
function sources(dir: string): { file: string; text: string }[] {
  return readdirSync(path.join(root, dir), { recursive: true, encoding: "utf8" })
    .filter((f) => /\.(tsx?|js)$/.test(f) && !f.endsWith("data.js"))
    .map((f) => ({ file: path.join(dir, f), text: readFileSync(path.join(root, dir, f), "utf8") }));
}
const site = ["app", "components", "lib"].flatMap(sources).filter((s) => !/label/.test(s.file));
const using = (list: { file: string; text: string }[], re: RegExp) => list.filter((s) => re.test(s.text)).map((s) => s.file).sort();

describe("the promises on /privacy match the code", () => {
  it("sets no cookies and uses no browser storage", () => {
    expect(using(site, /localStorage|sessionStorage|indexedDB|document\.cookie|cookies\(\)|cookies\.set|set-cookie/i)).toEqual([]);
  });
  it("the browser calls only the site's own three addresses", () => {
    expect(using(site, /\bfetch\(|sendBeacon|XMLHttpRequest|new WebSocket|EventSource/)).toEqual([
      "components/home/ActionPicker.tsx", "components/org/NotUs.tsx", "lib/ui/use-home-data.ts",
    ]);
  });
  it("only the button route reads a visitor's address, and only the button's files use the database", () => {
    expect(using(site, /x-(vercel-)?forwarded-for|x-real-ip/)).toEqual(["lib/notus/visitor.ts"]);
    expect(using(site, /visitorOf/)).toEqual(["app/api/not-us/route.ts", "lib/notus/visitor.ts"]);
    expect(using(site, /getStore\(/)).toEqual(["app/api/not-us/route.ts", "components/org/NotUsCount.tsx", "lib/notus/redis.ts"]);
  });
  it("uses no tracking or AI package", () => {
    const deps = Object.keys(JSON.parse(readFileSync(path.join(root, "package.json"), "utf8")).dependencies);
    expect(deps.filter((d) => /analytics|sentry|posthog|gtag|openai|anthropic|^ai$|speed-insights/.test(d))).toEqual([]);
  });
  it("the extension sends and saves nothing, and runs on four sites", () => {
    const code = sources("extension").filter((s) => !/test/.test(s.file));
    expect(using(code, /fetch\(|XMLHttpRequest|sendBeacon|chrome\.storage|localStorage|sessionStorage|cookie/)).toEqual([]);
    const manifest = JSON.parse(readFileSync(path.join(root, "extension/manifest.json"), "utf8"));
    expect(manifest.permissions ?? []).toEqual([]);
    const hosts = manifest.content_scripts.flatMap((c: { matches: string[] }) => c.matches).map((m: string) => new URL(m.replace("*", "")).host);
    expect(new Set(hosts).size).toBe(4);
    // It looks at whole result rows and the browser's language, so the page has to say both.
    const content = code.find((s) => s.file.endsWith("content.js"))?.text;
    expect(content).toContain("row.textContent");
    expect(content).toContain("navigator.language");
    const said = (t: typeof PRIVACY_EN) => t.sections.find((s) => s.id === "extension")?.lines.join(" ");
    expect(said(PRIVACY_EN)).toMatch(/text of each result row.*browser's language/);
    expect(said(PRIVACY_ES)).toMatch(/texto de cada fila de resultados.*idioma de su navegador/);
  });
});

describe("/privacy", () => {
  it("says the same things in both languages", () => {
    expect(PRIVACY_ES.sections.map((s) => [s.id, s.lines.length])).toEqual(PRIVACY_EN.sections.map((s) => [s.id, s.lines.length]));
  });
  it("names both companies, the 24 hours and the contact page", () => {
    for (const [t, lang] of [[PRIVACY_EN, "en"], [PRIVACY_ES, "es"]] as const) {
      const html = renderToStaticMarkup(createElement(PrivacyPage, { t, lang }));
      for (const word of ["Vercel", "Upstash", "IP", "24", ISSUES_URL]) expect(html).toContain(word);
      expect(html).not.toMatch(/GDPR|COPPA|HIPAA|unhackable|100% secure|bank-grade|\bwe\b/i);
    }
  });
  it("is linked from the footer in both languages, and the language switch goes between them", () => {
    const footer = readFileSync(path.join(root, "components/site-footer.tsx"), "utf8");
    expect(footer).toContain('href: "/privacy"');
    expect(footer).toContain('href: "/es/privacy"');
    expect(switchHref("/privacy")).toBe("/es/privacy");
    expect(switchHref("/es/privacy")).toBe("/privacy");
  });
  it("the words around the button say the same as the privacy page: a count, and a code for one day", () => {
    expect(UI_EN.notUsBody).toContain("scrambled code for one day");
    expect(UI_ES.notUsBody).toContain("código cifrado por un día");
    for (const t of [UI_EN, UI_ES]) expect(t.notUsBody + t.notUsThanks).not.toMatch(/only keep a count|solo guardo un conteo/i);
  });
});
