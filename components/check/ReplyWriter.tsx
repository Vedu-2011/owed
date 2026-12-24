"use client";
// "Reply to the finder": a copyable, printable note from fixed templates. Nothing is sent or stored by Owed.
import { useId, useState } from "react";
import { buildReply, replyWordsFor, type ReplyKind } from "@/lib/check/reply";
import type { Lang } from "@/lib/check/words";

const FOCUS = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus";
const CARD = "rounded-2xl bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgb(28_36_32/0.06),0_4px_16px_rgb(28_36_32/0.06)]";
const BTN = `min-h-12 rounded-xl px-5 py-2 font-semibold ${FOCUS}`;

const UI = {
  en: {
    heading: "Reply to the finder",
    intro: "A short, polite note you can copy. Owed does not send it. You send it yourself, if you want to.",
    askId: "Ask them for the State property ID",
    copy: "Copy the reply",
    copied: "Copied",
    print: "Print the reply",
    label: "Your reply",
    note: "Replace the words in [brackets] with your own. Fill in nothing you are not sure about.",
  },
  es: {
    heading: "Responder al gestor",
    intro: "Una nota corta y amable que puede copiar. Owed no la envía. Usted la envía, si quiere.",
    askId: "Pedirle el ID de propiedad del Estado",
    copy: "Copiar la respuesta",
    copied: "Copiado",
    print: "Imprimir la respuesta",
    label: "Su respuesta",
    note: "Cambie las palabras entre [corchetes] por las suyas. No escriba nada de lo que no esté seguro.",
  },
} as const;

export function ReplyWriter({ kind, lang, doubted = false }: { kind: ReplyKind; lang: Lang; doubted?: boolean }) {
  const id = useId();
  const ui = UI[lang];
  const w = replyWordsFor(lang);
  const [askId, setAskId] = useState(true);
  const [copied, setCopied] = useState(false);
  const text = buildReply(kind, lang, askId, doubted);

  if (text === null) {
    return (
      <section aria-labelledby={`${id}-h`} className="rounded-2xl bg-rose-tint p-5 text-rose-ink print:hidden" data-testid="reply-scam">
        <h3 id={`${id}-h`} className="text-xl font-semibold">{w.scamTitle}</h3>
        <p className="mt-2">{w.scamBody}</p>
      </section>
    );
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section aria-labelledby={`${id}-h`} className={`${CARD} flex flex-col gap-4`} data-testid="reply-writer" data-kind={kind}>
      <h3 id={`${id}-h`} className="text-xl font-semibold print:hidden">{ui.heading}</h3>
      <p className="print:hidden">{ui.intro}</p>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 print:hidden">
        <input type="checkbox" checked={askId} onChange={(e) => { setAskId(e.target.checked); setCopied(false); }}
          className={`size-5 accent-money ${FOCUS}`} data-testid="reply-ask-id" />
        {ui.askId}
      </label>
      <div>
        <p className="mb-1 font-medium print:hidden">{ui.label}</p>
        <pre lang={lang} className="whitespace-pre-wrap break-words rounded-xl bg-paper p-4 font-sans text-base leading-7 print:bg-white print:p-0"
          data-testid="reply-text">{text}</pre>
      </div>
      <p className="text-quiet print:hidden">{ui.note}</p>
      <div className="flex flex-wrap gap-2 print:hidden">
        <button type="button" onClick={copy} data-testid="reply-copy" className={`${BTN} bg-money text-white hover:bg-money-dark`}>
          {copied ? ui.copied : ui.copy}
        </button>
        <button type="button" onClick={() => window.print()} data-testid="reply-print" className={`${BTN} bg-green-tint text-green-ink hover:bg-paper`}>
          {ui.print}
        </button>
        <span role="status" aria-live="polite" className="sr-only">{copied ? ui.copied : ""}</span>
      </div>
    </section>
  );
}
