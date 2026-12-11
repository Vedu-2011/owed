// Saves the wide pipeline picture for the video: docs/video/pipeline.svg and a 1920x1080 docs/video/pipeline.png.
// Same component and same numbers as /method (public-data/live/pipeline.json). English only (the video is in English).
// Usage: npx tsx scripts/pipeline-stats/export-picture.tsx
import fs from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";
import { renderToStaticMarkup } from "react-dom/server";
import { PipelineDiagram } from "../../components/method/PipelineDiagram";
import { pipelineStrings } from "../../components/method/pipeline-strings";
import { readPipeline } from "../../lib/ui/pipeline";

const FONT = "'Public Sans', Helvetica, Arial, sans-serif";
const out = path.join(process.cwd(), "docs", "video");

async function main() {
  const stats = readPipeline(path.join(process.cwd(), "public-data", "live"));
  if (!stats) throw new Error("public-data/live/pipeline.json is missing or broken: run scripts/pipeline-stats/build.mjs first");
  const svg = renderToStaticMarkup(<PipelineDiagram t={pipelineStrings("en", stats)} layout="wide" font={FONT} />)
    .replace(' class="h-auto w-full"', "")
    .replace(' aria-hidden="true"', ' role="img"');
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, "pipeline.svg"), `${svg}\n`);

  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    await page.setContent(`<!doctype html><html><body style="margin:0">${svg}</body></html>`);
    await page.screenshot({ path: path.join(out, "pipeline.png"), clip: { x: 0, y: 0, width: 1920, height: 1080 } });
  } finally {
    await browser.close();
  }
  console.log("wrote docs/video/pipeline.svg and docs/video/pipeline.png");
}

main().catch((err) => {
  console.error("Could not save the pipeline picture:", err instanceof Error ? err.message : err);
  process.exitCode = 1;
});
