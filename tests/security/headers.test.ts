import { describe, expect, it } from "vitest";
import nextConfig from "@/next.config";
import robots from "@/app/robots";
import { SITE_URL } from "@/lib/ui/site-url";
import { contentSecurityPolicy, securityHeaders } from "@/lib/security/headers";

const byKey = (dev: boolean) => Object.fromEntries(securityHeaders(dev).map((h) => [h.key, h.value]));

describe("security headers", () => {
  it("production sends every header the review asked for", () => {
    const h = byKey(false);
    expect(h["X-Content-Type-Options"]).toBe("nosniff");
    expect(h["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
    expect(h["X-Frame-Options"]).toBe("DENY");
    expect(h["Strict-Transport-Security"]).toMatch(/max-age=\d{7,}/);
    expect(h["Permissions-Policy"]).toContain("camera=()");
    // Browsers no longer know this word and print a warning on every page.
    expect(h["Permissions-Policy"]).not.toContain("interest-cohort");
    expect(h["Content-Security-Policy"]).toContain("frame-ancestors 'none'");
  });
  it("the policy loads nothing from other sites and allows no plugins", () => {
    const csp = contentSecurityPolicy(false);
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("base-uri 'self'");
    expect(csp).toContain("form-action 'self'");
    expect(csp).not.toMatch(/https?:\/\//);
    expect(csp).not.toContain("*");
    expect(csp).not.toContain("unsafe-eval");
  });
  it("only development may use unsafe-eval or open sockets", () => {
    expect(contentSecurityPolicy(true)).toContain("'unsafe-eval'");
    expect(byKey(true)["Strict-Transport-Security"]).toBeUndefined();
  });
  it("the server does not announce its framework", () => {
    expect(nextConfig.poweredByHeader).toBe(false);
  });
  it("next.config applies the headers to every path", async () => {
    const rules = await nextConfig.headers!();
    expect(rules[0].source).toBe("/:path*");
    expect(rules[0].headers.map((h) => h.key)).toContain("Content-Security-Policy");
  });
});

describe("robots.txt", () => {
  it("lets people read pages, names the sitemap and gives away no private path", () => {
    const r = robots();
    const rule = Array.isArray(r.rules) ? r.rules[0] : r.rules;
    expect(rule.allow).toBe("/");
    expect(r.sitemap).toBe(`${SITE_URL}/sitemap.xml`);
    expect(JSON.stringify(r)).not.toMatch(/label|api/);
  });
  it("the JSON helpers ask search engines not to list them", async () => {
    const api = (await nextConfig.headers!()).find((r) => r.source === "/api/:path*");
    expect(api?.headers).toContainEqual({ key: "X-Robots-Tag", value: "noindex" });
  });
});
