import { describe, expect, it } from "vitest";
import { isCrossSiteRequest } from "@/lib/security/same-origin";

const req = (headers: Record<string, string>) => new Request("https://owed.example/api/not-us", { method: "POST", headers });

describe("isCrossSiteRequest", () => {
  it("lets a request with no Origin through (scripts and tests)", () => {
    expect(isCrossSiteRequest(req({}))).toBe(false);
  });
  it("lets the site's own pages through", () => {
    expect(isCrossSiteRequest(req({ origin: "https://owed.example", host: "owed.example" }))).toBe(false);
    expect(isCrossSiteRequest(req({ origin: "https://owed.example", "sec-fetch-site": "same-origin" }))).toBe(false);
    expect(isCrossSiteRequest(req({ origin: "https://owed.example", "x-forwarded-host": "owed.example", host: "internal:3000" }))).toBe(false);
  });
  it("stops another site", () => {
    expect(isCrossSiteRequest(req({ origin: "https://evil.example", host: "owed.example" }))).toBe(true);
    expect(isCrossSiteRequest(req({ "sec-fetch-site": "cross-site" }))).toBe(true);
    expect(isCrossSiteRequest(req({ origin: "https://owed.example.evil.test" }))).toBe(true);
  });
  it("stops an Origin that is not a web address", () => {
    expect(isCrossSiteRequest(req({ origin: "null" }))).toBe(true);
  });
});
