// Round-2 parts of /check: the group's own math (?org=), three sample offers, the law line and worked dollar examples.
import { SOURCES } from "@/lib/check/sources";
import { SAMPLES, sampleHref, workedExamples } from "@/lib/check/samples";
import { money, type Lang } from "@/lib/check/words";
import type { CenterWords } from "@/lib/check/words-center";
import type { OrgCash } from "@/lib/check/org";
import { packetHref } from "@/lib/check/params";
import { formatDate } from "@/lib/ui/money";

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
export function OrgCard({ c, lang, orgId, org }: { c: CenterWords; lang: Lang; orgId: string; org: OrgCash | null }) {
  if (!org || org.confirmedCents <= 0) {
    return <p className="rounded-xl bg-amber-tint p-4 text-amber-ink" data-testid="org-missing">{org ? c.orgNoCash : c.orgNone}</p>;
  }
  return (
    <section aria-labelledby="org-h" className={`${CARD} flex flex-col gap-3`} data-testid="org-card" data-org={orgId}>
      <h2 id="org-h" className="text-xl font-semibold">{c.orgHeading(org.name)}</h2>
      <p className="font-heading text-2xl leading-snug sm:text-3xl" data-testid="org-line">
        {c.orgLine(money(org.confirmedCents), money(org.capCents))}
      </p>
      <p className="text-quiet">{c.orgFrom(formatDate(org.fileDate, lang))}</p>
      <PacketLink c={c} lang={lang} org={orgId} />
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
