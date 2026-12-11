// The site's public address, for links that leave the browser: the QR code on a printed notice and the copied message.
// A printed sheet must point at the address that stays up, so this is the production site, not a preview.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://owed-ashen.vercel.app").replace(/\/+$/, "");

/** Full address of a group page, e.g. https://…/org/123456789 or https://…/es/org/123456789. */
export function groupUrl(orgBase: string, ein: string): string {
  return `${SITE_URL}${orgBase}/${encodeURIComponent(ein)}`;
}
