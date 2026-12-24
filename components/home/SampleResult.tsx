// The picture on the first screen: one typical find, drawn from that group's published file with the same words the
// full result card uses (lib/ui/action-strings.ts). Nothing here is typed by hand and nothing is clickable: the
// "try it" button, or a search, opens the working card in its place.
import type { ActionData } from "@/lib/check/action";
import { actionStrings } from "@/lib/ui/action-strings";
import { formatDollars } from "@/lib/ui/money";
import type { Lang } from "@/lib/ui/strings";

interface SampleResultProps { data: ActionData; lang: Lang; title: string; heldFor: string }

export function SampleResult({ data, lang, title, heldFor }: SampleResultProps) {
  const a = actionStrings(lang);
  const first = data.ids[0];
  return (
    <div className="fx-sample" data-testid="hero-sample">
      <p className="fx-sample-top">{title}</p>
      <p className="fx-sample-money tabular-nums">{formatDollars(data.confirmedCents / 100, { cents: true })}</p>
      <p className="fx-sample-name">{heldFor} <span lang="en">{data.name}, {data.city}</span></p>
      <ul role="list" className="fx-sample-list">
        <li><span aria-hidden="true">✓</span>{a.kitReady}</li>
        <li><span aria-hidden="true">✓</span>{a.noteReady}</li>
        {first ? <li><span aria-hidden="true">✓</span><span>{a.idLabel} <span className="font-mono text-base tabular-nums">{first.id}</span></span></li> : null}
      </ul>
    </div>
  );
}
