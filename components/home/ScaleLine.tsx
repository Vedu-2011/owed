// One plain line under the hero: how much California holds under group-looking names, how much of that looks like
// companies, and how much Owed could prove. A small bar shows the proven part to scale. Numbers come from stats.json.
import { scaleFacts, scaleSentence } from "@/lib/ui/scale-line";
import type { SiteScale } from "@/lib/ui/stats";
import type { Lang } from "@/lib/ui/strings";

/** The proven part is tiny on purpose (it is to scale), but it still has to be visible. */
const MIN_PROVEN_PX = 4;

export function ScaleLine({ scale, lang }: { scale: SiteScale; lang: Lang }) {
  const f = scaleFacts(scale, lang);
  const legend = lang === "es"
    ? { proven: "Comprobado por Owed", company: "Nombres de empresa", rest: "Otros nombres" }
    : { proven: "Proven by Owed", company: "Company-style names", rest: "Other names" };
  return (
    <div className="max-w-xl space-y-3" data-testid="scale-line">
      <p className="text-lg" data-testid="scale-sentence">{scaleSentence(f, lang)}</p>
      <div aria-hidden="true" className="space-y-2">
        <span className="flex h-4 w-full overflow-hidden bg-field" data-testid="scale-bar">
          <span className="h-full shrink-0 bg-money" style={{ width: `max(${MIN_PROVEN_PX}px, ${f.bar.proven}%)` }} data-testid="scale-bar-proven" />
          <span className="h-full flex-1" />
          <span className="h-full shrink-0 bg-money/35" style={{ width: `${f.bar.company}%` }} />
        </span>
        <span className="flex flex-wrap gap-x-4 gap-y-1 text-[15px] text-quiet">
          <span className="flex items-center gap-1.5"><span className="size-3 bg-money" />{legend.proven}</span>
          <span className="flex items-center gap-1.5"><span className="size-3 bg-money/35" />{legend.company}</span>
          <span className="flex items-center gap-1.5"><span className="size-3 bg-field shadow-[inset_0_0_0_1.5px_var(--color-quiet)]" />{legend.rest}</span>
        </span>
      </div>
    </div>
  );
}
