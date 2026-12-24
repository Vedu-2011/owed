// The printable one-page notice for one group: what the State holds, the proof, the State's property IDs, the 3 free
// claim steps, the safety line and a QR code back to the group page. On screen it looks like a sheet of paper.
// Every number comes from the group's published file. No address or email is shown.
import Link from "next/link";
import { notFound } from "next/navigation";
import { asShown, doubtOf } from "@/lib/check/doubt";
import { DOUBT_WORDS } from "@/lib/ui/doubt-words";
import { PrintNotice } from "@/components/org/PrintNotice";
import { formatDate, formatDollars } from "@/lib/ui/money";
import { ORG_STRINGS } from "@/lib/ui/org-strings";
import { proofRows } from "@/lib/ui/proof";
import { qrShape } from "@/lib/ui/qr";
import { readOrg } from "@/lib/ui/data";
import { groupUrl } from "@/lib/ui/site-url";
import { NOTICE_IDS, firstIds, messageArgs, proofMatch, tellFacts, type TellRecord } from "@/lib/ui/tell-group";
import { TELL_STRINGS, type TellStrings } from "@/lib/ui/tell-strings";
import { UI_STRINGS, type Lang } from "@/lib/ui/strings";

const SHEET = "rounded-2xl bg-white p-4 shadow-[0_1px_2px_rgb(28_36_32/.06),0_8px_28px_rgb(28_36_32/.10)] sm:p-10 print:rounded-none print:p-0 print:shadow-none";

export function NoticeView({ ein, lang }: { ein: string; lang: Lang }) {
  const published = readOrg(ein);
  if (!published) notFound();
  const result = asShown(published);
  const doubt = doubtOf(ein);
  const w = TELL_STRINGS[lang];
  const t = UI_STRINGS[lang];
  const o = ORG_STRINGS[lang];
  const { org } = result;
  const facts = tellFacts(result);
  const url = groupUrl(t.orgBase, org.ein);
  const date = formatDate(result.fileDate, lang);
  const args = messageArgs({ facts, name: org.name, city: org.city, date, url, maxIds: NOTICE_IDS });
  const proof = proofMatch(result, new Set(facts.records.map((r) => r.id)));
  const rows = proof && !doubt ? proofRows(org, proof.property, proof.match.why).filter((r) => r.field !== "street") : [];
  const qr = qrShape(url);
  // The notice lists every open record (Likely ones marked), so its "and N more" counts this list, not the message's.
  const { ids: shownIds, more } = firstIds(facts.records, NOTICE_IDS);
  // A doubted match gets the warning only: no proof, no property IDs, no claim steps to hand to a treasurer.
  const shown = doubt ? [] : facts.records.filter((r) => shownIds.includes(r.id));

  return (
    <div lang={lang} className="space-y-6 print:space-y-0" data-testid="notice-page">
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <Link href={`${t.orgBase}/${org.ein}`} className="inline-flex min-h-12 items-center text-lg text-money underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-focus">
          {w.backToGroup}
        </Link>
        <div className="space-y-1">
          <PrintNotice label={w.printButton} />
          <p className="max-w-sm text-base text-quiet">{w.printHint}</p>
        </div>
      </div>

      <article className={`${SHEET} notice-sheet space-y-5 text-ink print:space-y-2.5`} aria-labelledby="notice-title" data-testid="notice-sheet">
        <header className="flex items-baseline justify-between gap-4">
          <p className="font-heading text-2xl font-semibold text-money">Owed</p>
          <p className="text-base text-quiet print:text-sm">{w.noticeTitle} · {date}</p>
        </header>

        <div className="space-y-2 print:space-y-1">
          <p className="text-lg text-quiet print:text-sm">{w.noticeFor}: <span lang="en" className="font-semibold text-ink">{org.name}</span>, <span lang="en">{org.city}</span></p>
          <h1 id="notice-title" className="font-heading text-3xl leading-tight sm:text-4xl print:text-[22px]" data-testid="notice-lead">{w.lead(args)}</h1>
          {args.likelyToo ? <p className="text-lg print:text-sm">{w.likelyToo(args.likelyToo)}</p> : null}
          {facts.status === "likely" ? <p className="rounded-lg bg-amber-tint px-3 py-2 text-base text-amber-ink print:py-1 print:text-sm">{w.likelyWarn}</p> : null}
          {facts.status === "maybe" ? <p className="rounded-lg bg-gray-tint px-3 py-2 text-base text-gray-ink print:py-1 print:text-sm" data-testid="notice-maybe">{doubt ? `${DOUBT_WORDS[lang][doubt].title} ${DOUBT_WORDS[lang][doubt].body}` : w.maybeWarn}</p> : null}
          <p className="text-base text-quiet print:text-sm">{w.fileLine(date)}</p>
        </div>

        <div className="grid gap-5 print:gap-4 sm:grid-cols-[1fr_auto] sm:items-start print:grid-cols-[1fr_auto]">
          {rows.length > 0 ? (
            <section aria-labelledby="notice-proof" className="space-y-2 print:space-y-1">
              <h2 id="notice-proof" className="text-xl font-bold print:text-base">{w.proofTitle}</h2>
              <p className="text-base text-quiet print:text-sm">{w.proofSub}</p>
              <table className="w-full text-left text-sm [overflow-wrap:anywhere] sm:text-base print:text-sm" data-testid="notice-proof">
                <thead>
                  <tr className="bg-field">
                    <th scope="col" className="px-1 [overflow-wrap:normal] py-1 sm:px-2 print:py-0.5">{o.partCol}</th>
                    <th scope="col" className="px-1 py-1 sm:px-2 print:py-0.5">{o.stateRecord}</th>
                    <th scope="col" className="px-1 py-1 sm:px-2 print:py-0.5">{o.irsRecord}</th>
                    <th scope="col" className="px-1 py-1 sm:px-2 print:py-0.5">{o.matchCol}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.field} className="align-top even:bg-paper">
                      <th scope="row" className="px-1 [overflow-wrap:normal] py-1 font-semibold sm:px-2">{o.fields[r.field]}</th>
                      <td className="px-1 py-1 sm:px-2" lang="en">{r.state ?? o.empty}</td>
                      <td className="px-1 py-1 sm:px-2" lang="en">{r.irs ?? o.empty}</td>
                      <td className="px-1 py-1 sm:px-2">{o.verdicts[r.verdict]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          ) : <div />}
          <figure className="flex flex-col items-center gap-1 sm:w-44 print:w-36">
            <svg viewBox={`0 0 ${qr.size} ${qr.size}`} className="size-40 print:size-28" role="img" aria-label={w.qrAria(url)} data-testid="notice-qr" shapeRendering="crispEdges">
              <rect width={qr.size} height={qr.size} fill="#FFFFFF" />
              <path d={qr.d} fill="#1C2420" />
            </svg>
            <figcaption className="text-center text-sm text-quiet print:text-xs">{doubt ? w.qrLabelDoubted : w.qrLabel}<br /><span className="break-all text-ink">{url.replace(/^https:\/\//, "")}</span></figcaption>
          </figure>
        </div>

        {shown.length > 0 ? (
          <section aria-labelledby="notice-ids" className="space-y-2 print:space-y-1">
            <h2 id="notice-ids" className="text-xl font-bold print:text-base">{w.idsTitle}</h2>
            <p className="text-base text-quiet print:text-sm">{w.idsNote}</p>
            <ul className="grid gap-x-6 gap-y-1 text-base sm:grid-cols-2 print:grid-cols-3 print:text-sm" data-testid="notice-ids">
              {shown.map((r) => <IdLine key={r.id} r={r} w={w} />)}
            </ul>
            {more > 0 ? <p className="text-base text-quiet print:text-sm">{w.idsMore(more)}</p> : null}
          </section>
        ) : null}

        {doubt ? null : <section aria-labelledby="notice-steps" className="space-y-2 print:space-y-1">
          <h2 id="notice-steps" className="text-xl font-bold print:text-base">{w.stepsTitle}</h2>
          <ol className="grid gap-3 sm:grid-cols-3 print:grid-cols-3">
            {w.steps.map((s, i) => (
              <li key={s.title} className="rounded-xl bg-field p-3 text-base print:p-2 print:text-xs">
                <p className="font-bold"><span className="text-money">{i + 1}.</span> {s.title}</p>
                <p>{s.body}</p>
              </li>
            ))}
          </ol>
          <p className="text-base print:text-xs">{w.whoCanClaim}</p>
        </section>}

        <p className="rounded-xl bg-rose-tint px-4 py-3 text-lg font-semibold text-rose-ink print:py-2 print:text-sm" data-testid="notice-safety">{t.safetyLine}</p>
        <p className="text-sm text-quiet print:text-xs">{w.madeWith}</p>
      </article>
    </div>
  );
}

function IdLine({ r, w }: { r: TellRecord; w: TellStrings }) {
  const tags = [r.tier === "likely" ? w.likelyTag : null, r.pending ? w.pendingTag : null].filter(Boolean);
  return (
    <li className="flex justify-between gap-3 tabular-nums">
      <span>{r.id}</span>
      <span className="text-right">
        {r.amount === null ? w.noAmount : formatDollars(r.amount, { cents: true })}
        {tags.length > 0 ? <span className="text-quiet"> ({tags.join(", ")})</span> : null}
      </span>
    </li>
  );
}
