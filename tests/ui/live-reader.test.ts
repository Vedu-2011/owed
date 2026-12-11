import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it, vi } from "vitest";

// A made-up "live" folder (a copy of the sample files) proves the reader takes any folder with the same shapes.
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "owed-live-"));
fs.cpSync(path.join(process.cwd(), "public-data", "sample"), tmp, { recursive: true });
afterAll(() => { delete process.env.OWED_DATA_DIR; delete process.env.OWED_DATA; });

describe("live-data reader", () => {
  it("reads the folder named by OWED_DATA_DIR with OWED_DATA=live, same shapes as sample", async () => {
    process.env.OWED_DATA_DIR = tmp;
    process.env.OWED_DATA = "live";
    vi.resetModules();
    const data = await import("@/lib/ui/data");
    expect(data.DATA_SOURCE).toBe("live");
    expect(data.readIndex().orgs.length).toBeGreaterThan(0);
    expect(data.readAllOrgs().length).toBe(data.readIndex().orgs.length);
    expect(data.readOrg("../x")).toBeNull();
  });
  it("accepts an index row with an other-name field", async () => {
    const index = JSON.parse(fs.readFileSync(path.join(tmp, "index.json"), "utf8"));
    index.orgs[0].altName = "Made Up Nickname";
    fs.writeFileSync(path.join(tmp, "index.json"), JSON.stringify(index));
    vi.resetModules();
    const data = await import("@/lib/ui/data");
    expect(data.readIndex().orgs[0].altName).toBe("Made Up Nickname");
  });
});
