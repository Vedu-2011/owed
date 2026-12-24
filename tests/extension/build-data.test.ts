import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import type { OrgResult } from "../../lib/schema";

const require = createRequire(import.meta.url);
const matcher = require("../../extension/match.js");
const liveDirectory = new URL("../../public-data/live/", import.meta.url);
const live: {
  fileDate: string;
  totals: { confirmed: { dollars: number; orgsWithCash: number } };
  orgs: { ein: string; totalConfirmed: number }[];
} = JSON.parse(readFileSync(new URL("index.json", liveDirectory), "utf8"));

const bundleSource = readFileSync(new URL("../../extension/data.js", import.meta.url), "utf8");
const bundle: {
  fileDate: string;
  total: number;
  count: number;
  groups: Record<string, { d: number; p: number; ids: string[] }>;
} = JSON.parse(bundleSource.replace(/^[\s\S]*?globalThis\.OWED_DATA = /, "").replace(/;\s*$/, ""));

const cashGroups = live.orgs.filter((org) => org.totalConfirmed > 0);

function cents(dollars: number | null): number {
  return Math.round((dollars ?? 0) * 100);
}

describe("bundled extension data", () => {
  it("contains the same cash groups and confirmed cents as the published live index", () => {
    const { confirmed } = live.totals;
    const bundledCents = Object.values(bundle.groups).reduce((sum, group) => sum + cents(group.d), 0);

    // Pin the launch snapshot and keep the reconciliation active for future snapshots.
    if (live.fileDate === "2026-12-16") {
      expect(confirmed.orgsWithCash).toBe(487);
      expect(cents(confirmed.dollars)).toBe(397_724_802);
    }
    expect(bundle.fileDate).toBe(live.fileDate);
    expect(Object.keys(bundle.groups).sort()).toEqual(cashGroups.map((org) => org.ein).sort());
    expect(bundle.count).toBe(cashGroups.length);
    expect(bundle.count).toBe(confirmed.orgsWithCash);
    expect(bundledCents).toBe(cents(confirmed.dollars));
    expect(cents(bundle.total)).toBe(bundledCents);
  });

  it("reconciles every group to its confirmed properties and bundles each property only once", () => {
    const bundledProperties = new Set<string>();
    for (const { ein, totalConfirmed } of cashGroups) {
      const org: OrgResult = JSON.parse(readFileSync(new URL(`orgs/${ein}.json`, liveDirectory), "utf8"));
      const confirmedIds = [...new Set(org.matches.filter((match) => match.tier === "confirmed").map((match) => match.propertyId))].sort();
      const properties = org.properties.filter((property) => confirmedIds.includes(property.id));
      const propertyCents = properties.reduce((sum, property) => sum + cents(property.amount), 0);

      const group = bundle.groups[ein];
      expect(group, ein).toBeDefined();
      expect(properties.map((property) => property.id).sort(), ein).toEqual(confirmedIds);
      expect([...group.ids].sort(), ein).toEqual(confirmedIds);
      expect(group.p, ein).toBe(properties.length);
      expect(cents(group.d), ein).toBe(propertyCents);
      expect(propertyCents, ein).toBe(cents(totalConfirmed));

      for (const id of confirmedIds) {
        expect(bundledProperties.has(id), `duplicate property ${id}`).toBe(false);
        bundledProperties.add(id);
      }
    }
  });
});

describe("extension index identity", () => {
  it.each(["EIN: 01-2345678", "012345678", "/nonprofits/organizations/012345678"])(
    "normalizes %s to the bundle key with its leading zero",
    (input) => {
      const index = matcher.buildIndex({
        groups: { "012345678": { n: "Example Harbor Club", a: null, c: "Example Bay", ids: [] } },
      });

      expect(matcher.parseEin(input)).toBe("012345678");
      expect(matcher.lookupEin(index, matcher.parseEin(input))).toMatchObject({
        kind: "match",
        ein: "012345678",
      });
    },
  );

  it("keeps a shared name ambiguous even with a city hint or duplicate aliases", () => {
    const index = matcher.buildIndex({
      groups: {
        "012345678": { n: "Example Harbor Club, Inc.", a: "Example Harbor Club", c: "Example Bay", ids: [] },
        "023456789": { n: "Quiet Coast Society", a: "The Example Harbor Club", c: "Example Point", ids: [] },
      },
    });

    expect(matcher.lookupRow(index, ["Example Harbor Club"], "Example Harbor Club Example Bay")).toEqual({
      kind: "several",
      count: 2,
      eins: ["012345678", "023456789"],
    });
  });
});

describe("scripts in a checkout whose path has spaces", () => {
  it("build-data.mjs and pack.mjs run and write the same data", () => {
    const base = mkdtempSync(path.join(tmpdir(), "owed ext "));
    try {
      const root = path.join(base, "with spaces");
      mkdirSync(path.join(root, "scripts"), { recursive: true });
      cpSync(path.resolve(__dirname, "../../scripts/extension"), path.join(root, "scripts/extension"), { recursive: true });
      cpSync(path.resolve(__dirname, "../../extension"), path.join(root, "extension"), { recursive: true });
      mkdirSync(path.join(root, "public-data"), { recursive: true });
      cpSync(path.resolve(__dirname, "../../public-data/live"), path.join(root, "public-data/live"), { recursive: true });
      mkdirSync(path.join(root, "analysis/accuracy-300"), { recursive: true });
      cpSync(path.resolve(__dirname, "../../analysis/accuracy-300/labels.json"), path.join(root, "analysis/accuracy-300/labels.json"));
      execFileSync("node", [path.join(root, "scripts/extension/build-data.mjs")], { cwd: root });
      expect(readFileSync(path.join(root, "extension/data.js"), "utf8")).toBe(bundleSource);
      execFileSync("node", [path.join(root, "scripts/extension/pack.mjs")], { cwd: root });
      expect(existsSync(path.join(root, "public/owed-extension.zip"))).toBe(true);
    } finally {
      rmSync(base, { recursive: true, force: true });
    }
  }, 60_000);
});
