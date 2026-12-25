// Which visitor a request came from, for the daily limit only. Vercel's edge writes these headers itself, so a visitor
// cannot choose them there. (On your own computer anyone can set them; the all-visitors limit still holds.)
import { isIPv6 } from "node:net";

const MAX_ADDRESS_CHARS = 80;
/** One home or phone gets a whole /64 of IPv6 addresses, so its first four groups stand for one visitor. */
const IPV6_NETWORK_GROUPS = 4;
const IPV6_GROUPS = 8;

/** "2001:db8::1" → "2001:db8:0:0" (its /64). An IPv4 address, also one written inside IPv6, stays itself. */
export function visitorNetwork(address: string): string {
  const plain = address.split("%")[0].toLowerCase();
  const inside = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/.exec(plain);
  if (inside) return inside[1];
  if (!isIPv6(plain)) return address;
  const [head, tail] = plain.split("::");
  const start = head ? head.split(":") : [];
  const end = tail ? tail.split(":") : [];
  const gap = tail === undefined ? 0 : Math.max(0, IPV6_GROUPS - start.length - end.length);
  const groups = [...start, ...Array<string>(gap).fill("0"), ...end];
  return groups.slice(0, IPV6_NETWORK_GROUPS).map((g) => Number.parseInt(g, 16).toString(16)).join(":");
}

export function visitorOf(headers: Headers): string {
  const first = (name: string) => headers.get(name)?.split(",")[0]?.trim();
  const address = first("x-vercel-forwarded-for") || first("x-real-ip") || first("x-forwarded-for");
  return address ? visitorNetwork(address.slice(0, MAX_ADDRESS_CHARS)) : "unknown";
}
