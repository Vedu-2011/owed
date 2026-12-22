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
    ? { proven: "Lo que Owed pudo confirmar", company: "Nombres de empresa", rest: "Otros nombres" }
    : { proven: "What Owed could confirm", company: "Company-style names", rest: "Other names" };
  return (
    <div className="max-w-xl space-y-3 rounded-2xl bg-money-dark/60 p-4" data-testid="scale-line">
      <p className="text-lg text-paper" data-testid="scale-sentence">{scaleSentence(f, lang)}</p>
      <div aria-hidden="true" className="space-y-2">
        <span className="flex h-3 w-full overflow-hidden rounded-full bg-paper/25" data-testid="scale-bar">
          <span className="h-full shrink-0 bg-amber-tint" style={{ width: `max(${MIN_PROVEN_PX}px, ${f.bar.proven}%)` }} data-testid="scale-bar-proven" />
          <span className="h-full flex-1" />
          <span className="h-full shrink-0 bg-paper/55" style={{ width: `${f.bar.company}%` }} />
        </span>
        <span className="flex flex-wrap gap-x-4 gap-y-1 text-[15px] text-paper/85">
          <span className="flex items-center gap-1.5"><span className="size-3 rounded-full bg-amber-tint" />{legend.proven}</span>
          <span className="flex items-center gap-1.5"><span className="size-3 rounded-full bg-paper/55" />{legend.company}</span>
          <span className="flex items-center gap-1.5"><span className="size-3 rounded-full bg-paper/25" />{legend.rest}</span>
        </span>
      </div>
    </div>
  );
}
