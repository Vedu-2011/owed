// Round-2 parts of /check: the group's own math (?org=), three sample offers, the law line and worked dollar examples.
import { SOURCES } from "@/lib/check/sources";
import { SAMPLES, sampleHref, workedExamples } from "@/lib/check/samples";
import { money, type Lang } from "@/lib/check/words";
import type { CenterWords } from "@/lib/check/words-center";
import type { OrgCash } from "@/lib/check/org";
import { packetHref } from "@/lib/check/params";
import { DOUBT_WORDS } from "@/lib/ui/doubt-words";
import { formatDate } from "@/lib/ui/money";
import { ruleTable } from "@/lib/check/rule-table";
import { wordsFor } from "@/lib/check/words";
import { capCents, checkOffer } from "@/lib/check/rules";

export const CARD = "rounded-2xl bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgb(28_36_32/0.06),0_4px_16px_rgb(28_36_32/0.06)]";
export const FOCUS = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus";
export const LINK = `underline decoration-2 underline-offset-4 text-money hover:text-money-dark rounded ${FOCUS}`;

export function PacketLink({ c, lang, org }: { c: CenterWords; lang: Lang; org: string }) {
  return (
    <a href={packetHref(lang, org)} data-testid="packet-link"
      className={`flex min-h-12 items-center justify-center rounded-xl bg-green-tint px-6 py-3 text-lg font-semibold text-green-ink hover:bg-paper sm:self-start ${FOCUS}`}>
      {c.packetLink}
    </a>
  );
}

/** "On this group's $X the most a finder may take is $Y." Or a plain note when the id is unknown or has no cash. */
export function OrgCard({ c, lang, orgId, org, showPacket = true }: { c: CenterWords; lang: Lang; orgId: string; org: OrgCash | null; showPacket?: boolean }) {
  if (org?.doubt) {
    const d = DOUBT_WORDS[lang][org.doubt];
    return <p className="rounded-xl bg-amber-tint p-4 text-amber-ink" data-testid="org-doubted"><strong><span lang="en">{org.name}</span>: {d.title}</strong> {d.body}</p>;
  }
  if (!org || org.confirmedCents <= 0) {
    return <p className="rounded-xl bg-amber-tint p-4 text-amber-ink" data-testid="org-missing">{org ? c.orgNoCash : c.orgNone}</p>;
  }
  return (
    <section aria-labelledby="org-h" className={`${CARD} flex flex-col gap-3`} data-testid="org-card" data-org={orgId}>
      <h2 id="org-h" className="text-xl font-semibold">{c.orgHeading(org.name)}</h2>
      <p className="font-heading text-2xl leading-snug sm:text-3xl" data-testid="org-line">
        {c.orgLine(money(org.confirmedCents), money(org.capCents))}
      </p>
      <p data-testid="org-rule">{c.orgRule(money(org.confirmedCents))}</p>
      <p className="text-quiet">{c.orgFrom(formatDate(org.fileDate, lang))}</p>
      {showPacket ? <PacketLink c={c} lang={lang} org={orgId} /> : null}
    </section>
  );
}

export function SamplePicker({ c, base, amountCents, org }: { c: CenterWords; base: string; amountCents: number; org: string | null }) {
  return (
    <section aria-labelledby="samples-h" className="flex flex-col gap-3" data-testid="samples">
      <div>
        <h2 id="samples-h" className="text-xl font-semibold">{c.samplesHeading}</h2>
        <p className="text-quiet">{c.samplesHint(money(amountCents))}</p>
      </div>
      <ul role="list" className="grid gap-3 sm:grid-cols-3">
        {SAMPLES.map((s) => (
          <li key={s.id}>
            <a href={sampleHref(base, s, amountCents, org)} data-testid={`sample-${s.id}`}
              className={`flex h-full min-h-12 flex-col gap-1 rounded-xl bg-paper p-4 hover:bg-green-tint ${FOCUS}`}>
              <span className="font-semibold text-money underline decoration-2 underline-offset-4">{c.samples[s.id].title}</span>
              <span>{c.samples[s.id].body}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function LawBox({ c }: { c: CenterWords }) {
  const cap = SOURCES.ccp1582_cap;
  const upfront = SOURCES.ccp1582_upfront;
  return (
    <section aria-labelledby="law-h" className={`${CARD} flex flex-col gap-3`} data-testid="law">
      <h2 id="law-h" className="text-xl font-semibold">{c.lawHeading}</h2>
      <p>{c.lawCapLead} <q className="font-semibold" lang="en" data-testid="law-cap">{cap.quote}</q>.</p>
      <p>{c.lawUpfrontLead} <q className="font-semibold" lang="en" data-testid="law-upfront">{upfront.quote}</q>.</p>
      <a href={cap.url} className={`${LINK} self-start`}>{c.lawLink}</a>
    </section>
  );
}

export function WorkedExamples({ c }: { c: CenterWords }) {
  return (
    <section aria-labelledby="ex-h" className="flex flex-col gap-3" data-testid="examples">
      <h2 id="ex-h" className="text-xl font-semibold">{c.examplesHeading}</h2>
      <table className="w-full border-separate border-spacing-y-2 text-left text-[15px] tabular-nums sm:text-[17px]">
        <thead className="text-quiet">
          <tr>
            <th scope="col" className="pr-2 align-bottom font-medium">{c.exampleCols.amount}</th>
            <th scope="col" className="pr-2 align-bottom font-medium">{c.exampleCols.cap}</th>
            <th scope="col" className="align-bottom font-medium">{c.exampleCols.keep}</th>
          </tr>
        </thead>
        <tbody>
          {workedExamples().map((e) => (
            <tr key={e.amountCents} className="bg-paper" data-testid="example-row">
              <td className="rounded-l-xl px-2 py-3 font-semibold sm:p-3">{money(e.amountCents)}</td>
              <td className="px-2 py-3 sm:p-3">{money(e.capCents)}</td>
              <td className="rounded-r-xl px-2 py-3 sm:p-3">{money(e.keepCents)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-quiet">{c.examplesNote}</p>
    </section>
  );
}

/** The checker's full rule table, built from the same constants the checker runs on, with the "no lawyer" line. */
export function RuleTable({ lang }: { lang: Lang }) {
  const w = wordsFor(lang);
  return (
    <section aria-labelledby="rules-h" className={`${CARD} flex flex-col gap-3`} data-testid="rule-table">
      <h2 id="rules-h" className="text-xl font-semibold">{w.rulesHeading}</h2>
      <p>{w.rulesIntro}</p>
      <ul role="list" className="flex flex-col gap-2">
        {ruleTable(lang).map((r) => (
          <li key={r.id} data-testid="rule-row" data-id={r.id} className="grid gap-1 rounded-xl bg-paper p-3 sm:grid-cols-[1fr_1.4fr_1fr] sm:gap-4">
            <p className="font-semibold"><span className="sr-only">{w.rulesCols.rule}: </span>{r.look} <span className="font-normal text-quiet">({w.severity[r.severity]})</span></p>
            <p><span className="sr-only">{w.rulesCols.says}: </span>{r.says}</p>
            <p className="text-[15px]">
              <span className="sr-only">{w.rulesCols.source}: </span>
              {r.sources.map((id, i) => (
                <span key={id}>{i > 0 ? " · " : ""}<a href={SOURCES[id].url} className={LINK}>{SOURCES[id].name[lang]}</a></span>
              ))}
            </p>
          </li>
        ))}
      </ul>
      <p data-testid="rules-rounding">{w.rulesRounding}</p>
      <p className="font-semibold" data-testid="rules-no-lawyer">{w.rulesNoLawyer}</p>
    </section>
  );
}

/** A worked example result on the first screen of a blank /check: the "over the limit" sample, worked out by the real rules. */
export function FirstExample({ lang, amountCents, fee, href }: { lang: Lang; amountCents: number; fee: string; href: string }) {
  const w = wordsFor(lang);
  const r = checkOffer({ amount: amountCents / 100, fee, feeUnit: "pct" });
  const cap = r.keep?.capCents ?? capCents(amountCents);
  return (
    <section aria-labelledby="first-ex-h" className="flex flex-col gap-2 rounded-2xl bg-rose-tint p-5 text-rose-ink" data-testid="first-example">
      <p className="text-sm font-semibold uppercase tracking-wide" data-testid="first-example-badge">{w.exampleBadge}: {w.exampleNotYours}</p>
      <h2 id="first-ex-h" className="text-lg font-semibold">{w.exampleHeading}</h2>
      <p className="font-heading text-2xl leading-snug" data-testid="first-example-verdict">{w.verdictCap}</p>
      <p data-testid="first-example-line">{w.exampleLine(money(amountCents), `${fee}%`, money(cap), money(r.keep?.yourselfCents ?? amountCents))}</p>
      <a href={href} className={`${LINK} self-start`}>{w.exampleLink}</a>
    </section>
  );
}
