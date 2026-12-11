import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { after, connection } from "next/server";
import { networkInterfaces } from "node:os";

import { LabelTool } from "@/components/label/LabelTool";
import { benchDir, keysMatch, readOrCreateKey } from "@/components/label/files";
import { isLabelToolEnabled } from "@/components/label/guard";
import { isLocalHost } from "@/components/label/key";

// Local tool that reads files on every visit: a blocking (non-prerendered) route is what we want.
export const instant = false;

export const metadata: Metadata = {
  title: "Label pairs (local only)",
  robots: { index: false, follow: false },
};

function port(host: string | null): string {
  return host?.match(/:(\d+)$/)?.[1] ?? "3003";
}

/** Links a phone on the same Wi-Fi can open (reachable with `next dev -H 0.0.0.0`). They carry the key. */
function phoneUrls(host: string | null, key: string): string[] {
  return Object.values(networkInterfaces())
    .flat()
    .filter((net) => net && net.family === "IPv4" && !net.internal)
    .map((net) => `http://${net!.address}:${port(host)}/label?key=${key}`);
}

export default async function LabelPage({ searchParams }: { searchParams: Promise<{ key?: string | string[] }> }) {
  // Guard BEFORE connection(): in a production build this throws while prerendering, so /label is a real 404
  // (status 404, not a streamed 200 page that shows "not found").
  if (!isLabelToolEnabled()) notFound();
  await connection();
  const host = (await headers()).get("host");
  const given = (await searchParams).key;
  let key: string;
  try {
    key = await readOrCreateKey(benchDir());
  } catch {
    // Setup problem (for example DATA_DIR missing). Only this Mac gets told; everyone else sees a plain 404.
    if (!isLocalHost(host)) notFound();
    return (
      <div className="space-y-3 py-6">
        <h1 className="text-2xl font-bold">The label tool is not set up yet</h1>
        <p className="text-lg">
          Set DATA_DIR in .env.local to a full folder path (starting with /), make sure that folder can be written to,
          then restart the dev server and reload this page.
        </p>
      </div>
    );
  }
  if (keysMatch(typeof given === "string" ? given : null, key)) {
    return <LabelTool labelKey={key} phoneUrls={phoneUrls(host, key)} />;
  }
  // No key in the link: never hand the key to the browser (the Host header can be faked).
  // The link is printed only in the terminal that runs the dev server, which only this Mac can see.
  if (!isLocalHost(host)) notFound();
  // Dev-only tool: the terminal is the one safe place to show the link.
  // after() runs outside rendering, so React's dev log stream never carries the key to the browser.
  const link = `http://localhost:${port(host)}/label?key=${key}`;
  after(() => console.info(`\n  Label tool link (keep it private): ${link}\n`));
  return (
    <div className="space-y-3 py-6">
      <h1 className="text-2xl font-bold">Open your private label link</h1>
      <p className="text-lg">
        Look at the Terminal window where the dev server is running. It just printed a line that starts with
        “Label tool link”. Click that link (or copy it here). The link has a secret key, so only you can save answers.
      </p>
    </div>
  );
}
