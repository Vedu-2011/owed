// Only ids that look like a published file name are used (no fs here, so client-safe code can import it).
const ORG_ID = /^[A-Za-z0-9-]{1,20}$/;

export function cleanOrgId(raw: string | string[] | undefined): string | null {
  const v = (Array.isArray(raw) ? raw[0] : raw)?.trim() ?? "";
  return ORG_ID.test(v) ? v : null;
}
