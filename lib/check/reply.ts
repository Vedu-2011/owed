// "Reply to the finder": a short, polite note a group's treasurer can copy. Fixed templates, no AI.
// Nothing is sent by Owed. The only law line is the 10% cap (CCP §1582, see lib/check/sources.ts).
// No "report it to ..." line: no official reporting source was opened in RESEARCH, so none is shown.
import type { CheckResult } from "./rules";
import type { Lang } from "./words";

export type ReplyKind = "fair" | "overCap" | "scam";

/** fair = fee at or under the cap or unknown; overCap = fee above 10%; scam = a scam sign is ticked. */
export function replyKind(r: CheckResult): ReplyKind {
  if (r.verdict === "stop" && r.findings.some((f) => f.id === "fee_over_cap")) return "overCap";
  if (r.verdict === "stop") return "scam";
  return "fair";
}

interface ReplyWords {
  hello: string;
  decline: string;
  /** Used when my own check did not agree with the group's match: it promises to check, not to claim. */
  declineCheck: string;
  askId: string;
  cap: string;
  closing: string;
  sign: readonly string[];
  /** Shown instead of a letter when it looks like a scam. */
  scamTitle: string;
  scamBody: string;
}

const EN: ReplyWords = {
  hello: "Hello,",
  decline:
    "Thank you for writing about unclaimed property. No thank you. We will claim directly from the State of California, which is free.",
  declineCheck:
    "Thank you for writing about unclaimed property. No thank you. We will check with the State of California ourselves, which is free.",
  askId:
    "If you believe you found money held for our group, please send the State property ID so we can look it up ourselves on the State Controller's site.",
  cap: "Also, California law (Code of Civil Procedure §1582) says a finder may not take more than 10% of the recovered property.",
  closing: "Thank you,",
  sign: ["[Your name]", "[Group name]"],
  scamTitle: "This looks like a scam. Best not to reply.",
  scamBody:
    "Replying tells them your address is real. Do not send money, bank details or your Social Security number. Claiming is free on the State Controller's site.",
};

const ES: ReplyWords = {
  hello: "Hola,",
  decline:
    "Gracias por escribirnos sobre propiedad no reclamada. No, gracias. Reclamaremos directamente al Estado de California, lo cual es gratis.",
  declineCheck:
    "Gracias por escribirnos sobre propiedad no reclamada. No, gracias. Preguntaremos nosotros mismos al Estado de California, lo cual es gratis.",
  askId:
    "Si cree que encontró dinero a nombre de nuestro grupo, envíenos el ID de propiedad del Estado para buscarlo nosotros mismos en el sitio del Contralor del Estado.",
  cap: "Además, la ley de California (Código de Procedimiento Civil §1582) dice que un gestor no puede cobrar más del 10% de la propiedad recuperada.",
  closing: "Gracias,",
  sign: ["[Su nombre]", "[Nombre del grupo]"],
  scamTitle: "Esto parece una estafa. Lo mejor es no responder.",
  scamBody:
    "Responder le confirma que su dirección es real. No envíe dinero, datos del banco ni su número de Seguro Social. Reclamar es gratis en el sitio del Contralor del Estado.",
};

export const replyWordsFor = (lang: Lang): ReplyWords => (lang === "es" ? ES : EN);

/** The note to copy, or null for a scam (the advice is not to answer at all). */
export function buildReply(kind: ReplyKind, lang: Lang, askPropertyId: boolean, doubted = false): string | null {
  if (kind === "scam") return null;
  const w = replyWordsFor(lang);
  const paragraphs = [w.hello, doubted ? w.declineCheck : w.decline];
  if (kind === "overCap") paragraphs.push(w.cap);
  if (askPropertyId) paragraphs.push(w.askId);
  paragraphs.push([w.closing, ...w.sign].join("\n"));
  return paragraphs.join("\n\n");
}
