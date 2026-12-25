// Share card for one group page: name, amount, town and match level, from the group's published file.
import { CARD_SIZE, groupCardImage } from "@/components/share/ShareCard";
import { readIndex, readOrg } from "@/lib/ui/data";
import { missingFile } from "@/lib/ui/missing";
import { CARD_WORDS } from "@/lib/ui/share-card";

export const alt = CARD_WORDS.en.alt.group;
export const size = CARD_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return readIndex().orgs.map((o) => ({ ein: o.ein }));
}

export default async function Image({ params }: { params: Promise<{ ein: string }> }) {
  const { ein } = await params;
  if (!readOrg(ein)) return missingFile();
  return groupCardImage(ein, "en");
}
