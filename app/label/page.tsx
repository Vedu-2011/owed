import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { networkInterfaces } from "node:os";

import { LabelTool } from "@/components/label/LabelTool";
import { benchDir, keysMatch, readOrCreateKey } from "@/components/label/files";
import { isLabelToolEnabled } from "@/components/label/guard";
import { isLocalHost } from "@/components/label/key";

// Local tool that reads files on every visit: a blocking (non-prerendered) route is what we want.
export const instant = false;

export const metadata: Metadata = {
  title: "Label pairs (local only) · Owed",
  robots: { index: false, follow: false },
};

/** Links a phone on the same Wi-Fi can open (only reachable with `next dev -H 0.0.0.0`). They carry the key. */
function phoneUrls(host: string | null, key: string): string[] {
  const port = host?.match(/:(\d+)$/)?.[1] ?? "3003";
  return Object.values(networkInterfaces())
    .flat()
    .filter((net) => net && net.family === "IPv4" && !net.internal)
    .map((net) => `http://${net!.address}:${port}/label?key=${key}`);
}

export default async function LabelPage({ searchParams }: { searchParams: Promise<{ key?: string | string[] }> }) {
  // Guard BEFORE connection(): in a production build this throws while prerendering, so /label is a real 404
  // (status 404, not a streamed 200 page that shows "not found").
  if (!isLabelToolEnabled()) notFound();
  await connection();
  const host = (await headers()).get("host");
  const given = (await searchParams).key;
  const key = await readOrCreateKey(benchDir());
  // On this Mac: open freely. From another device: only with the key in the link.
  if (!isLocalHost(host) && !keysMatch(typeof given === "string" ? given : null, key)) notFound();
  return <LabelTool labelKey={key} phoneUrls={isLocalHost(host) ? phoneUrls(host, key) : []} />;
}
