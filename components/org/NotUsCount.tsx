import { getStore } from "@/lib/notus/redis";
import { readNotUsCount } from "@/lib/notus/store";
import { UI_STRINGS, type Lang } from "@/lib/ui/strings";

/** "N people said this isn't them" — only a number. Shows nothing when there are none or Redis is not connected. */
export async function NotUsCount({ ein, lang = "en" }: { ein: string; lang?: Lang }) {
  const store = getStore();
  if (!store) return null;
  const n = await readNotUsCount(store, ein).catch(() => 0);
  if (n === 0) return null;
  return <p className="text-base text-quiet" data-testid="not-us-count">{UI_STRINGS[lang].notUsCount(n)}</p>;
}
