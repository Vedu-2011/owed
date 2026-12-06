// Shared by the page, the API and the client (no Node imports here).
export const LABEL_KEY_HEADER = "x-label-key";

/** True when the page was opened on this Mac itself (http://localhost:… or 127.0.0.1). */
export function isLocalHost(host: string | null): boolean {
  if (!host) return false;
  const name = host.startsWith("[") ? host.slice(1, host.indexOf("]")) : host.split(":")[0];
  return name === "localhost" || name === "127.0.0.1" || name === "::1";
}
