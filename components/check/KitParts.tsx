// The finished claim kit on /check/packet: a filled checklist (one box per property) and a "Note for your board" draft.
import { orgCash } from "@/lib/check/org";
import { SOURCES } from "@/lib/check/sources";
import { money } from "@/lib/check/words";
import { boardNote, kitProperties, kitWords } from "@/lib/check/kit";
import type { Lang } from "@/lib/check/words";
import { formatDate } from "@/lib/ui/money";
import { CARD, LINK } from "./CheckParts";
import { CopyNoteButton } from "./CopyNoteButton";

type Org = NonNullable<ReturnType<typeof orgCash>>;
const PRINT_CARD = `${CARD} print:p-0 print:shadow-none`;
/** A drawn box that prints (a plain empty square, no checkbox widget, so nothing is saved or sent). */
const Box = () => <span aria-hidden className="mt-1 inline-block size-5 shrink-0 rounded-md bg-paper shadow-[inset_0_0_0_2px_#1C2420] print:shadow-[inset_0_0_0_1.5px_#000]" />;

function Item({ children, testId }: { children: React.ReactNode; testId?: string }) {
  return <li className="flex items-start gap-3" data-testid={testId}><Box /><span>{children}</span></li>;
}

export function ClaimChecklist({ o, lang }: { o: Org; lang: Lang }) {
  const k = kitWords(lang);
  const props = kitProperties(o, lang, (d) => formatDate(d, lang));
  const papers = SOURCES.claimit_papers;
  return (
    <section aria-labelledby="kit-h" className={`${PRINT_CARD} flex flex-col gap-4 print:gap-2`} data-testid="kit-checklist">
      <div>
        <h2 id="kit-h" className="text-xl font-semibold">{k.checklistHeading}</h2>
        <p className="text-quiet">{k.checklistLead}</p>
      </div>
      <div className="flex flex-col gap-2">
        <h3 className="font-semibold">{k.propertiesHeading}</h3>
        <ul role="list" className="flex flex-col gap-2" data-testid="kit-properties">
          {props.map((p) => <Item key={p.id} testId="kit-property">{p.line}</Item>)}
        </ul>
        <p className="font-semibold" data-testid="kit-total">{k.totalLine(money(o.confirmedCents), money(o.capCents))}</p>
      </div>
      <div className="flex flex-col gap-2" data-testid="packet-papers">
        <h3 className="font-semibold">{k.papersHeading}</h3>
        <p>{k.papersQuoteLead} <q lang="en" className="font-semibold">{papers.quote}</q></p>
        <ul role="list" className="flex flex-col gap-2">
          {k.papersItems.map((t) => <Item key={t}>{t}</Item>)}
        </ul>
        <p><a href={papers.url} className={LINK}>claimit.ca.gov</a> · {formatDate(papers.opened, lang)}<span className="hidden print:inline"> ({papers.url.replace(/^https:\/\//, "")})</span></p>
      </div>
      <div className="flex flex-col gap-2" data-testid="kit-sign">
        <h3 className="font-semibold">{k.signHeading}</h3>
        <ul role="list" className="flex flex-col gap-2">
          {k.signItems.map((t) => <Item key={t}>{t}</Item>)}
        </ul>
        <p className="font-mono">{k.signBlank}: ______________________</p>
      </div>
      <div className="flex flex-col gap-2" data-testid="kit-file">
        <h3 className="font-semibold">{k.fileHeading}</h3>
        <ul role="list" className="flex flex-col gap-2">
          {k.fileItems.map((t) => <Item key={t}>{t}</Item>)}
        </ul>
      </div>
    </section>
  );
}

export function BoardNote({ o, lang }: { o: Org; lang: Lang }) {
  const k = kitWords(lang);
  const lines = boardNote(o, lang, (d) => formatDate(d, lang));
  const plain = [...lines, k.signerBlank, k.titleBlank, k.dateBlank].join("\n\n");
  return (
    <section id="board-note" aria-labelledby="note-h" className={`${PRINT_CARD} flex flex-col gap-3 scroll-mt-4 print:break-before-page`} data-testid="board-note">
      <div className="flex flex-wrap items-center gap-3">
        <h2 id="note-h" className="text-xl font-semibold">{k.noteHeading}</h2>
        <span className="rounded-full bg-amber-tint px-3 py-1 text-sm font-semibold text-amber-ink" data-testid="note-draft">{k.noteDraftBadge}</span>
      </div>
      <p className="text-quiet print:hidden">{k.noteHint}</p>
      <div className="flex flex-col gap-3 rounded-xl bg-paper p-4 print:bg-transparent print:p-0" data-testid="note-body">
        {lines.map((l) => <p key={l}>{l}</p>)}
        <p className="font-mono">{k.signerBlank}</p>
        <p className="font-mono">{k.titleBlank}</p>
        <p className="font-mono">{k.dateBlank}</p>
      </div>
      <CopyNoteButton text={plain} label={k.copyLabel} doneLabel={k.copiedLabel} />
    </section>
  );
}
