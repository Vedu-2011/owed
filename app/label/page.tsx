import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { networkInterfaces } from "node:os";

import { LabelTool } from "@/components/label/LabelTool";
import { isLabelToolEnabled } from "@/components/label/guard";

// Local tool that reads files on every visit: a blocking (non-prerendered) route is what we want.
export const instant = false;

export const metadata: Metadata = {
  title: "Label pairs (local only) · Owed",
  robots: { index: false, follow: false },
};

/** Addresses a phone on the same Wi-Fi can open (only meaningful with `next dev -H 0.0.0.0`). */
function phoneUrls(host: string | null): string[] {
  const port = host?.split(":")[1] ?? "3003";
  return Object.values(networkInterfaces())
    .flat()
    .filter((net) => net && net.family === "IPv4" && !net.internal)
    .map((net) => `http://${net!.address}:${port}/label`);
}

export default async function LabelPage() {
  // Guard BEFORE connection(): in a production build this throws while prerendering, so /label is a real 404
  // (status 404, not a streamed 200 page that shows "not found").
  if (!isLabelToolEnabled()) notFound();
  await connection();
  const host = (await headers()).get("host");
  return <LabelTool phoneUrls={phoneUrls(host)} />;
}
