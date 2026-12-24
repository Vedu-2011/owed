// The card that ACTS once a group is found: the money, the claim kit already made, the board note already drafted,
// and the one next step (file free on the State's site) with the State IDs ready to copy.
// Server-safe (no state of its own) so the home search and the top of a group page share it.
// Never invents a link: ClaimIt's address is the State's own (lib/ui/sourced.ts), the same one the claim kit uses.
import type { ReactNode } from "react";
import { checkHref, packetHref } from "@/lib/check/params";
import type { ActionData } from "@/lib/check/action";
import { DOUBT_WORDS } from "@/lib/ui/doubt-words";
import { actionStrings } from "@/lib/ui/action-strings";
import { formatDollars } from "@/lib/ui/money";
import { STATE_SEARCH_URL } from "@/lib/ui/sourced";
import type { Lang } from "@/lib/ui/strings";
import { CopyButton } from "./CopyButton";

const money = (cents: number) => formatDollars(cents / 100, { cents: true });
const FOCUS = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus";
const LINK = `font-semibold text-money underline decoration-2 underline-offset-4 hover:text-money-dark rounded ${FOCUS}`;
const BTN = `inline-flex min-h-12 items-center justify-center rounded-xl px-5 py-2.5 text-center text-lg font-semibold ${FOCUS}`;
/** IDs shown before "Show N more IDs" (the rest sit in a plain <details>, so it works without JavaScript). */
const IDS_FIRST = 5;

interface ActionResultProps {
  data: ActionData;
  lang: Lang;
  /** Where the card sits, so it reads on that background. */
  tone?: "white" | "green";
  /** Link to the group's own page (shown on the home search; not needed on the group page itself). */
  fullPageHref?: string;
  /** Heading level the card's title uses. */
  headingId: string;
}

function Step({ mark, children, testId }: { mark: string; children: ReactNode; testId?: string }) {
  return (
    <li className="grid grid-cols-[1.75rem_1fr] gap-x-2" data-testid={testId}>
      <span aria-hidden className="pt-0.5 text-xl font-bold leading-snug text-money">{mark}</span>
      <div className="min-w-0 space-y-2">{children}</div>
    </li>
  );
}

function IdRow({ id, cents, started, lang }: { id: string; cents: number; started?: boolean; lang: Lang }) {
  const a = actionStrings(lang);
  return (
    <li className="flex items-center justify-between gap-3 rounded-lg bg-paper px-3 py-1.5" data-testid="action-id">
      <span className="min-w-0 text-base">
        <span className="sr-only">{a.idLabel} </span>
        <span className="font-mono tabular-nums" data-testid="action-id-value">{id}</span>
        {cents > 0 ? <span className="text-quiet"> · {money(cents)}</span> : null}
        {started ? <span className="text-amber-ink"> · {a.startedTag}</span> : null}
      </span>
      <CopyButton text={id} label={a.copy} doneLabel={a.copied} failedLabel={a.copyFailed} ariaLabel={a.copyIdFor(id)} />
    </li>
  );
}

function ConfirmedBody({ data, lang, fullPageHref }: { data: ActionData; lang: Lang; fullPageHref?: string }) {
  const a = actionStrings(lang);
  const base = lang === "es" ? "/es/check" : "/check";
  const kit = packetHref(lang, data.ein);
  const first = data.ids.slice(0, IDS_FIRST);
  const rest = data.ids.slice(IDS_FIRST);
  return (
    <>
      {data.startedCents > 0 ? (
        <p className="rounded-xl bg-amber-tint px-4 py-3 text-base font-semibold text-amber-ink" data-testid="action-started">
          {data.startedCents >= data.confirmedCents ? a.startedAll : a.startedSome(money(data.startedCents))}
        </p>
      ) : null}
      <ol role="list" className="space-y-4">
        <Step mark="✓" testId="action-kit-step">
          <p className="text-lg"><span className="sr-only">{a.doneLabel} </span>{a.kitReady}</p>
          <a href={kit} data-testid="packet-link" className={`${BTN} bg-money text-white hover:bg-money-dark`}>{a.kitButton}</a>
        </Step>
        <Step mark="✓" testId="action-note-step">
          <p className="text-lg"><span className="sr-only">{a.doneLabel} </span>{a.noteReady}</p>
          <a href={`${kit}#board-note`} data-testid="action-note" className={`${BTN} bg-green-tint text-green-ink hover:bg-paper`}>{a.noteButton}</a>
        </Step>
        <Step mark="→" testId="action-next-step">
          <p className="text-lg"><span className="font-semibold">{a.nextLabel}</span> {a.nextTitle}</p>
          <p className="text-base text-quiet">{a.nextBody}</p>
          <ul role="list" className="space-y-1.5" data-testid="action-ids">
            {first.map((r) => <IdRow key={r.id} id={r.id} cents={r.cents} started={r.started} lang={lang} />)}
          </ul>
          {rest.length > 0 ? (
            <details>
              <summary className={`inline-flex min-h-11 cursor-pointer items-center ${LINK}`}>{a.moreIds(rest.length)}</summary>
              <ul role="list" className="mt-1.5 space-y-1.5">
                {rest.map((r) => <IdRow key={r.id} id={r.id} cents={r.cents} started={r.started} lang={lang} />)}
              </ul>
            </details>
          ) : null}
          {data.ids.length > 1 ? (
            <div><CopyButton text={data.ids.map((r) => r.id).join("\n")} label={a.copyAll} doneLabel={a.copyAllDone} failedLabel={a.copyFailed} testId="action-copy-all" /></div>
          ) : null}
          <a href={STATE_SEARCH_URL} data-testid="action-claimit" className={`${BTN} bg-money text-white hover:bg-money-dark`}>{a.claimButton}</a>
        </Step>
      </ol>
      <p className="text-base">
        {a.offerLead}{" "}
        <a href={checkHref(base, data.confirmedCents / 100, data.ein)} data-testid="action-offer" className={`inline-flex min-h-11 items-center ${LINK}`}>{a.offerLink}</a>
      </p>
      {fullPageHref ? (
        <p className="text-base"><a href={fullPageHref} data-testid="action-full-page" className={`inline-flex min-h-11 items-center ${LINK}`}>{a.fullPage}</a></p>
      ) : null}
    </>
  );
}

function NotConfirmedBody({ data, lang, fullPageHref }: { data: ActionData; lang: Lang; fullPageHref?: string }) {
  const a = actionStrings(lang);
  const likely = data.state === "likely";
  return (
    <div className="space-y-2" data-testid={likely ? "action-likely" : "action-none"}>
      <p className="text-lg font-semibold" lang="en" data-testid="action-name">{data.name}, {data.city}</p>
      <p className="text-base">{[data.noAmountCount > 0 && a.noAmountBody, likely && a.likelyBody(data.likelyCount)].filter(Boolean).join(" ") || a.noneBody}</p>
      {likely ? <p className="text-base text-quiet">{a.likelyHow}</p> : null}
      <p className="flex flex-wrap gap-x-5">
        {fullPageHref ? <a href={fullPageHref} data-testid="action-full-page" className={`inline-flex min-h-11 items-center ${LINK}`}>{a.fullPage}</a> : null}
        {likely ? <a href={a.claimHref} data-testid="action-claim-help" className={`inline-flex min-h-11 items-center ${LINK}`}>{a.likelyHowLink}</a> : null}
        <a href={STATE_SEARCH_URL} data-testid="action-state-search" className={`inline-flex min-h-11 items-center ${LINK}`}>{a.stateSearch}</a>
      </p>
    </div>
  );
}

/** My own accuracy check did not agree with this match: one warning, no kit, no amount. */
function DoubtedBody({ data, lang, fullPageHref }: { data: ActionData; lang: Lang; fullPageHref?: string }) {
  const a = actionStrings(lang);
  return (
    <div className="space-y-2" data-testid="action-doubted">
      <p className="text-lg font-semibold" lang="en" data-testid="action-name">{data.name}, {data.city}</p>
      <p className="text-lg">{DOUBT_WORDS[lang][data.doubt ?? "unsure"].body}</p>
      <p className="flex flex-wrap gap-x-5">
        <a href={STATE_SEARCH_URL} data-testid="action-state-search" className={`inline-flex min-h-11 items-center ${LINK}`}>{a.stateSearch}</a>
        {fullPageHref ? <a href={fullPageHref} data-testid="action-full-page" className={`inline-flex min-h-11 items-center ${LINK}`}>{a.fullPageDoubted}</a> : null}
      </p>
    </div>
  );
}

export function ActionResult({ data, lang, tone = "white", fullPageHref, headingId }: ActionResultProps) {
  const a = actionStrings(lang);
  const confirmed = data.state === "confirmed";
  const surface = tone === "green" ? "bg-white shadow-[0_1px_2px_rgb(28_36_32/.06),0_4px_16px_rgb(28_36_32/.08)]" : "bg-white";
  return (
    <section aria-labelledby={headingId} lang={lang} data-testid="action-card" data-state={data.state} className={`space-y-4 rounded-2xl p-5 text-ink ${surface}`}>
      <h2 id={headingId} tabIndex={-1} className="font-heading text-2xl leading-snug focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus sm:text-3xl" data-testid="action-title">
        {confirmed ? (
          <>
            {a.foundLead}<span className="text-money tabular-nums" data-testid="action-money">{money(data.confirmedCents)}</span>{a.foundMid}
            <span lang="en">{data.name}</span>{a.foundTail(data.count)}
          </>
        ) : data.state === "doubted" ? DOUBT_WORDS[lang][data.doubt ?? "unsure"].title : data.noAmountCount > 0 ? a.noAmountTitle(data.noAmountCount) : data.state === "likely" ? a.likelyTitle : a.noneTitle}
      </h2>
      {confirmed ? <ConfirmedBody data={data} lang={lang} fullPageHref={fullPageHref} />
        : data.state === "doubted" ? <DoubtedBody data={data} lang={lang} fullPageHref={fullPageHref} /> : <NotConfirmedBody data={data} lang={lang} fullPageHref={fullPageHref} />}
      <p className="rounded-xl bg-rose-tint px-4 py-3 text-base font-semibold text-rose-ink" data-testid="action-safety">{a.safety}</p>
    </section>
  );
}
