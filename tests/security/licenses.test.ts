// Every package in package-lock.json must have a license we are allowed to ship (see docs/CREDITS.md, "License check").
// A new package with GPL, AGPL, SSPL, no license, or a weak-copyleft license outside the named packages fails here.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

type LockPackage = { license?: string; dev?: boolean };
const lock = JSON.parse(readFileSync(path.join(process.cwd(), "package-lock.json"), "utf8")) as { packages: Record<string, LockPackage> };
const deps = Object.entries(lock.packages).filter(([key]) => key !== "");
const nameOf = (key: string) => key.replace(/^.*node_modules\//, "");

// Permissive: fine anywhere.
const PERMISSIVE = new Set(["MIT", "ISC", "Apache-2.0", "BSD-2-Clause", "BSD-3-Clause", "0BSD", "BlueOak-1.0.0", "CC0-1.0", "(MIT OR CC0-1.0)"]);
// Allowed only for the packages named here, because we use them unchanged:
// - sharp's prebuilt libvips (LGPL-3.0, Next.js image tool, linked as a separate library)
// - axe-core and lightningcss (MPL-2.0, file-level copyleft; dev tools that never ship in the site's code)
// - caniuse-lite (CC-BY-4.0 data about browsers, credited in docs/CREDITS.md)
// - gsap (GSAP's Standard "no charge" license: free for any site, including its plugins; the one limit is building a
//   no-code visual animation tool that competes with Webflow, which Owed is not)
// - webgl-constants (drei -> detect-gpu): its package.json has no "license" field, but its LICENSE file is MIT
const NAMED: Array<[RegExp, RegExp | null]> = [
  [/^@img\/sharp-/, /^(LGPL-3\.0-or-later|Apache-2\.0 AND LGPL-3\.0-or-later( AND MIT)?)$/],
  [/^(@axe-core\/playwright|axe-core|lightningcss(-[a-z0-9-]+)?)$/, /^MPL-2\.0$/],
  [/^caniuse-lite$/, /^CC-BY-4\.0$/],
  [/^gsap$/, /^Standard 'no charge' license: https:\/\/gsap\.com\/standard-license\.?$/],
  [/^webgl-constants$/, null], // null = no license field; checked by hand (MIT LICENSE file, Dec 19, 2026)
];

export function licenseAllowed(name: string, license: string | undefined): boolean {
  if (!license) return NAMED.some(([who, lic]) => lic === null && who.test(name));
  if (PERMISSIVE.has(license)) return true;
  return NAMED.some(([who, lic]) => lic !== null && who.test(name) && lic.test(license));
}

describe("dependency licenses", () => {
  it("the lockfile lists packages", () => {
    expect(deps.length).toBeGreaterThan(300);
  });

  it("every package has an allowed license", () => {
    const bad = deps.filter(([key, p]) => !licenseAllowed(nameOf(key), p.license)).map(([key, p]) => `${nameOf(key)}: ${p.license ?? "none"}`);
    expect(bad).toEqual([]);
  });

  it("MPL tools stay dev-only", () => {
    const mplInSite = deps.filter(([, p]) => p.license === "MPL-2.0" && !p.dev).map(([key]) => nameOf(key));
    expect(mplInSite).toEqual([]);
  });

  it("rejects copyleft, missing and look-alike licenses", () => {
    expect(licenseAllowed("left-pad", "GPL-3.0")).toBe(false);
    expect(licenseAllowed("left-pad", "AGPL-3.0-only")).toBe(false);
    expect(licenseAllowed("left-pad", undefined)).toBe(false);
    expect(licenseAllowed("left-pad", "LGPL-3.0-or-later")).toBe(false);
    expect(licenseAllowed("left-pad", "MPL-2.0")).toBe(false);
    expect(licenseAllowed("@img/sharp-libvips-linux-x64", "LGPL-3.0-or-later")).toBe(true);
    expect(licenseAllowed("@img/sharp-libvips-linux-x64", "GPL-3.0")).toBe(false);
    expect(licenseAllowed("gsap", "GPL-3.0")).toBe(false);
    expect(licenseAllowed("webgl-constants", "GPL-3.0")).toBe(false);
    expect(licenseAllowed("some-other-gl", undefined)).toBe(false);
  });
});
