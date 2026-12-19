// A browser always says where a POST came from. If it says another site, the request is not ours to answer
// (stops a web page on another site from making a visitor's browser press our buttons).
// Requests with no Origin (scripts, curl, tests) are not browsers acting for a visitor, so they pass.

export function isCrossSiteRequest(request: Request): boolean {
  const h = request.headers;
  const fetchSite = h.get("sec-fetch-site");
  if (fetchSite === "cross-site") return true;
  const origin = h.get("origin");
  if (!origin) return false;
  let originHost: string;
  try {
    originHost = new URL(origin).host;
  } catch {
    return true; // "null" or garbage
  }
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? new URL(request.url).host;
  return originHost !== host.split(",")[0].trim();
}
