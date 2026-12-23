// The hero check shows one typical find (not the biggest outlier). Its name, town and amount come from the live file.
import { expect, test } from "@playwright/test";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const file = path.join(process.cwd(), "public-data", "live", "orgs", "770039617.json");
const live = process.env.OWED_DATA === "live" && existsSync(file);

test("home check: 'A typical find' with the group's name, town and amount from its file", async ({ page }) => {
  test.skip(!live, "needs a build made with OWED_DATA=live");
  const org = JSON.parse(readFileSync(file, "utf8"));
  const dollars = `$${Math.round(org.totalConfirmed).toLocaleString("en-US")}`;
  await page.goto("/");
  const still = page.locator(".fx-check-still");
  await expect(still).toContainText("A typical find");
  await expect(still).toContainText(dollars);
  await expect(still).toContainText(`Held for ${org.org.name}, ${org.org.city}`);
});
