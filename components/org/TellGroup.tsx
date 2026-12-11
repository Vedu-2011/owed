// "Tell this group" on a group page: a link to the printable one-page notice and a short message to copy.
// No address or email is shown or guessed; the visitor chooses who to tell.
import Link from "next/link";
import { FileText } from "lucide-react";
import { CopyMessage } from "@/components/org/CopyMessage";
import type { OrgResult } from "@/lib/schema";
import { formatDate } from "@/lib/ui/money";
import { groupUrl } from "@/lib/ui/site-url";
import { MESSAGE_IDS, messageArgs, tellFacts } from "@/lib/ui/tell-group";
import { TELL_STRINGS } from "@/lib/ui/tell-strings";
import { UI_STRINGS, type Lang } from "@/lib/ui/strings";

export function TellGroup({ result, lang }: { result: OrgResult; lang: Lang }) {
  const w = TELL_STRINGS[lang];
  const t = UI_STRINGS[lang];
  const facts = tellFacts(result);
  if (facts.status === "paid") return null;
  const { org } = result;
  const text = w.message(messageArgs({
    facts, name: org.name, city: org.city, date: formatDate(result.fileDate, lang), url: groupUrl(t.orgBase, org.ein), maxIds: MESSAGE_IDS,
  }));
  return (
    <section id="tell" aria-labelledby="tell-title" className="scroll-mt-32 space-y-5" data-testid="tell-group">
      <div className="space-y-2">
        <h2 id="tell-title" className="font-heading text-3xl sm:text-4xl">{w.kitTitle}</h2>
        <p className="max-w-2xl text-lg">{w.kitBody(org.name)}</p>
        <p className="max-w-2xl text-base text-quiet">{w.kitNever}</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-start">
        <figure className="space-y-2">
          <figcaption className="text-base font-semibold text-quiet">{w.messageLabel}</figcaption>
          <p className="rounded-2xl bg-white p-5 text-lg shadow-[0_1px_2px_rgb(28_36_32/.06),0_4px_16px_rgb(28_36_32/.06)]" data-testid="tell-message">{text}</p>
        </figure>
        <div className="space-y-4">
          <CopyMessage text={text} label={w.copyButton} copied={w.copied} failed={w.copyFail} />
          <Link
            href={`${t.orgBase}/${org.ein}/notice`} data-testid="notice-link"
            className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-white px-5 text-lg font-semibold text-money shadow-[0_1px_2px_rgb(28_36_32/.08),0_4px_12px_rgb(28_36_32/.08)] hover:bg-green-tint focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            <FileText aria-hidden="true" className="size-5" />{w.noticeLink}
          </Link>
        </div>
      </div>
    </section>
  );
}
