import { DATA_SOURCE } from "@/lib/ui/data";
import { UI_STRINGS, type Lang } from "@/lib/ui/strings";

/** Shown while the site runs on made-up data, so nobody mistakes it for real money. */
export function SampleNote({ lang = "en" }: { lang?: Lang }) {
  const t = UI_STRINGS[lang];
  if (DATA_SOURCE !== "sample") return null;
  return (
    <p className="rounded-xl bg-amber-tint px-4 py-3 text-base text-amber-ink">
      <strong>{t.practiceTitle}</strong> {t.practiceBody}
    </p>
  );
}
