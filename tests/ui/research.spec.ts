// /research + /es/research: summary, method steps, accuracy table with ranges, downloads (or honest coming-soon),
// limits, open questions, repo contact line, safety lines, links from footer/home/method, no sideways scroll, axe 0.
//   BASE_URL=http://localhost:<port> npx playwright test tests/ui/research.spec.ts
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const CASES = [
  { path: "/research", lang: "en", h1: "Owed as a research dataset", safety: "Owed is not the State.", learning: "For learning and checking only.", dataNeeded: "Data needed:" },
  { path: "/es/research", lang: "es", h1: "Owed como conjunto de datos", safety: "Owed no es el Estado.", learning: "Solo para aprender y revisar.", dataNeeded: "Datos necesarios:" },
];
const SHOT_DIR = process.env.SHOT_DIR;

for (const c of CASES) {
  for (const width of [375, 1440]) {
    test(`${c.path} @${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      const res = await page.goto(c.path);
      expect(res?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", c.lang);
      await expect(page.getByRole("heading", { level: 1 })).toContainText(c.h1);
      // Lab-style first screen: finding sentence, author line, data line, links.
      await expect(page.getByTestId("one-sentence")).toContainText(/487/);
      await expect(page.getByTestId("author-line")).toContainText("Vedhanth Mellamputi, Irvington High School, Fremont, CA");
      await expect(page.getByTestId("data-line")).toContainText("2026");
      await expect(page.getByTestId("header-links").locator("a")).toHaveCount(4);
      // Findings, chart (values written as text), detection note, cite box.
      await expect(page.getByTestId("findings").locator("li")).toHaveCount(3);
      await expect(page.getByTestId("left-soon")).toHaveCount(0);
      await expect(page.getByTestId("band-9")).toContainText(/6[.,]07%/);
      expect(await page.getByTestId("size-chart").locator("li").count()).toBe(10);
      await expect(page.getByTestId("detection-note")).toBeVisible();
      for (const li of await page.getByTestId("open-questions").locator("li").all()) await expect(li).toContainText(c.dataNeeded);
      await expect(page.getByTestId("citation-apa")).toContainText("Mellamputi, V. (2026)");
      await expect(page.getByTestId("citation-bibtex")).toContainText("@dataset");
      expect(await page.getByTestId("method-steps").locator("li").count()).toBe(5);
      expect(await page.getByTestId("open-questions").locator("li").count()).toBe(5);
      expect(await page.getByTestId("limits").locator("li").count()).toBeGreaterThanOrEqual(2);
      await expect(page.getByTestId("work-with-me").locator("a")).toHaveAttribute("href", /^https:\/\/github\.com\//);
      await expect(page.getByTestId("research-safety")).toContainText(c.safety);
      await expect(page.getByTestId("learning-line")).toContainText(c.learning);
      // Every download is either a real link or an honest "coming soon".
      const items = page.getByTestId("downloads").locator("li");
      expect(await items.count()).toBeGreaterThanOrEqual(7);
      for (const li of await items.all()) {
        const ready = await li.getAttribute("data-ready");
        if (ready === "yes") await expect(li.locator("a[download]")).toHaveCount(1);
      }
      // Tables carry a caption and column headers.
      for (const table of await page.locator("table").all()) {
        await expect(table.locator("caption")).toHaveCount(1);
        expect(await table.locator("th").count()).toBeGreaterThan(0);
      }
      const sideways = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(sideways).toBeLessThanOrEqual(0);
      const axe = await new AxeBuilder({ page }).analyze();
      const bad = axe.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(bad.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
      if (SHOT_DIR) await page.screenshot({ path: `${SHOT_DIR}/${c.lang}-research-${width}.png`, fullPage: true });
    });
  }
}

test("paper and report download; the cite file downloads", async ({ request }) => {
  const paper = await request.get("/research/download/PAPER.pdf");
  expect(paper.status()).toBe(200);
  expect(paper.headers()["content-type"]).toContain("application/pdf");
  const report = await request.get("/research/download/REPORT.md");
  expect(report.status()).toBe(200);
  expect(await report.text()).toContain("Who is left behind?");
  expect((await request.get("/research/download/CITATION.cff")).status()).toBe(200);
});

test("footer, home and /method link to /research; unknown download is a plain 404", async ({ page, request }) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto("/");
  await expect(page.getByTestId("research-link")).toHaveAttribute("href", "/research");
  await expect(page.getByTestId("footer-research")).toHaveAttribute("href", "/research");
  await page.goto("/method");
  await expect(page.getByTestId("research-link")).toHaveAttribute("href", "/research");
  const bad = await request.get("/research/download/..%2F..%2Fpackage.json");
  expect(bad.status()).toBe(404);
});
