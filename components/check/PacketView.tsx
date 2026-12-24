// /check/packet?org=<id>: a printable one-page claim packet for one group, built from its published file.
// Steps are the same ones /claim shows. Papers: only the State's own words (lib/check/sources.ts "claimit_papers").
import { STEPS, CLAIMIT_HOME } from "@/components/claim/content";
import { CLAIM_ES } from "@/components/claim/es";
import { PrintButton } from "@/components/claim/PrintButton";
import { orgCash, cleanOrgId, type OrgCash } from "@/lib/check/org";
import type { SearchParams } from "@/lib/check/params";
import { money, wordsFor, type Lang } from "@/lib/check/words";
import { PACKET_EN, PACKET_ES, type PacketWords } from "@/lib/check/words-center";
import { actionStrings } from "@/lib/ui/action-strings";
import { DOUBT_WORDS, type Doubt } from "@/lib/ui/doubt-words";
import { STATE_SEARCH_URL } from "@/lib/ui/sourced";
import { formatDate } from "@/lib/ui/money";
import { CARD, FOCUS, LINK } from "./CheckParts";
import { BoardNote, ClaimChecklist } from "./KitParts";

const PRINT_CARD = `${CARD} print:p-0 print:shadow-none`;
const packetWords = (lang: Lang): PacketWords => (lang === "es" ? PACKET_ES : PACKET_EN);

function MoneyTable({ o, p, lang }: { o: OrgCash; p: PacketWords; lang: Lang }) {
  return (
    <section aria-labelledby="money-h" className={`${PRINT_CARD} flex flex-col gap-3 print:hidden`}>
      <h2 id="money-h" className="text-xl font-semibold">{p.moneyHeading}</h2>
      {/* On a phone the four columns stack into one card per property; on paper and wide screens it is a table. */}
      <table className="w-full text-left text-[15px] print:text-[10pt]" data-testid="packet-table">
        <thead className="sr-only sm:not-sr-only print:not-sr-only">
          <tr className="text-quiet">
            <th scope="col" className="pb-1 pr-3 font-medium">{p.cols.id}</th>
            <th scope="col" className="pb-1 pr-3 font-medium">{p.cols.type}</th>
            <th scope="col" className="pb-1 pr-3 font-medium">{p.cols.holder}</th>
            <th scope="col" className="pb-1 text-right font-medium">{p.cols.amount}</th>
          </tr>
        </thead>
        <tbody>
          {o.rows.map((r, i) => (
            <tr key={r.id} data-testid="packet-row" className={`grid grid-cols-2 gap-x-3 rounded-xl p-3 sm:table-row print:table-row print:break-inside-avoid ${i % 2 === 0 ? "bg-paper" : ""}`}>
              <td className="font-mono sm:py-2 sm:pl-2 sm:pr-3 print:py-0.5">{r.id}</td>
              <td className="col-span-2 row-start-2 sm:py-2 sm:pr-3 print:py-0.5">{lang === "es" ? r.typeEs : r.typeEn}</td>
              <td className="col-span-2 row-start-3 text-quiet sm:py-2 sm:pr-3 print:py-0.5">{r.holder ?? p.noHolder}</td>
              <td className="text-right font-semibold tabular-nums sm:py-2 sm:pr-2 print:py-0.5">{r.cents > 0 ? money(r.cents) : p.noCash}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="grid grid-cols-2 p-3 sm:table-row print:table-row">
            <th scope="row" colSpan={3} className="text-left text-lg font-semibold sm:pt-3 print:pt-2 print:text-[11pt]">{p.total}</th>
            <td className="text-right text-lg font-semibold tabular-nums sm:pt-3 sm:pr-2 print:pt-2 print:text-[11pt]" data-testid="packet-total">{money(o.confirmedCents)}</td>
          </tr>
        </tfoot>
      </table>
      <p className="rounded-xl bg-green-tint p-3 text-green-ink print:p-0" data-testid="packet-cap">{p.capLine(money(o.capCents))}</p>
    </section>
  );
}

function Steps({ p, lang }: { p: PacketWords; lang: Lang }) {
  const steps = lang === "es" ? CLAIM_ES.steps : STEPS;
  return (
    <section aria-labelledby="steps-h" className={`${PRINT_CARD} flex flex-col gap-3 print:gap-1`} data-testid="packet-steps">
      <h2 id="steps-h" className="text-xl font-semibold">{p.stepsHeading}</h2>
      <p><a href={CLAIMIT_HOME.href} className={LINK}>{p.claimitLink}</a></p>
      <ol className="flex flex-col gap-3 print:grid print:grid-cols-3 print:gap-2">
        {steps.map((s, i) => (
          <li key={s.title}>
            <p className="font-semibold">{p.stepWord} {i + 1}: {s.title}</p>
            <ul className="list-disc pl-5">{s.body.map((b) => <li key={b}>{b}</li>)}</ul>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Missing({ p, lang, title, body }: { p: PacketWords; lang: Lang; title: string; body: string }) {
  return (
    <section className={`${CARD} flex flex-col gap-3`} data-testid="packet-missing">
      <h1 className="font-heading text-[30px] leading-tight sm:text-4xl">{title}</h1>
      <p>{body}</p>
      <a href={lang === "es" ? "/es" : "/"} className={`${LINK} self-start`}>{p.missingLink}</a>
    </section>
  );
}

/** No kit for a match my own accuracy check did not agree with. */
function Doubted({ name, doubt, lang }: { name: string; doubt: Doubt; lang: Lang }) {
  const d = DOUBT_WORDS[lang][doubt];
  return (
    <section className="flex flex-col gap-3 rounded-2xl bg-amber-tint p-5 text-amber-ink sm:p-6" data-testid="packet-doubted">
      <p className="text-lg font-semibold" lang="en">{name}</p>
      <h1 className="font-heading text-[30px] leading-tight sm:text-4xl">{d.title}</h1>
      <p className="text-lg">{d.body}</p>
      <a href={STATE_SEARCH_URL} className={`${LINK} self-start`}>{actionStrings(lang).stateSearch}</a>
    </section>
  );
}

async function Packet({ searchParams, lang }: { searchParams: Promise<SearchParams>; lang: Lang }) {
  const p = packetWords(lang);
  const id = cleanOrgId((await searchParams).org);
  const o = orgCash(id);
  if (!id || !o) return <Missing p={p} lang={lang} title={p.missingHeading} body={p.missingBody} />;
  if (o.doubt) return <Doubted name={o.name} doubt={o.doubt} lang={lang} />;
  if (o.confirmedCents <= 0) return <Missing p={p} lang={lang} title={o.name} body={p.noMoneyBody} />;
  const w = wordsFor(lang);
  return (
    <article className="flex flex-col gap-6 print:gap-2" data-testid="packet" data-org={id}>
      <header className="flex flex-col gap-1">
        <p className="text-quiet">{p.h1}</p>
        <h1 className="font-heading text-[30px] leading-tight sm:text-4xl print:text-[16pt]" data-testid="packet-name">{o.name}</h1>
        <p>{p.intro(o.city)}</p>
        <p className="text-quiet">{p.ein}: <span className="font-mono">{o.ein}</span> · {p.fileDate(formatDate(o.fileDate, lang))}</p>
      </header>
      <ClaimChecklist o={o} lang={lang} />
      <MoneyTable o={o} p={p} lang={lang} />
      <Steps p={p} lang={lang} />
      <BoardNote o={o} lang={lang} />
      <div className="flex flex-col gap-3 print:hidden">
        <PrintButton label={p.printLabel} hint={p.printHint} />
        <a href={`${w.checkHref}?org=${encodeURIComponent(id)}`} className={`${LINK} self-start ${FOCUS}`}>{p.backToCheck}</a>
      </div>
    </article>
  );
}

export function PacketView({ searchParams, lang }: { searchParams: Promise<SearchParams>; lang: Lang }) {
  return (
    <div lang={lang} className="mx-auto flex w-full max-w-3xl flex-col gap-6 py-4 text-[17px] leading-relaxed print:max-w-none print:py-0 print:text-[10pt] print:leading-snug">
      {/* Only this page renders this rule, so other pages keep the site's own print margins. */}
      <style>{"@media print { @page { size: letter; margin: 0.45in; } main#main { padding: 0 !important; } }"}</style>
      {/* No Suspense here: the page blocks on the address bar (instant = false), so the packet is in the first HTML and shows without JavaScript. */}
      <Packet searchParams={searchParams} lang={lang} />
      {/* Shown on every state of this page (packet, unknown group, no money). */}
      <section className="flex flex-col gap-1 print:text-[10pt]">
        <p className="font-semibold" data-testid="check-safety">{wordsFor(lang).safety}</p>
        <p className="font-semibold" data-testid="not-advice">{wordsFor(lang).notAdvice}</p>
      </section>
    </div>
  );
}
