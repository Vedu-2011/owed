// Draws the share cards (1200x630 Open Graph images) with next/og. The words come from lib/ui/share-card.ts.
// next/og draws a small subset of CSS: every box with more than one child needs display: flex.
import type { ReactNode } from "react";
import { ImageResponse } from "next/og";
import { DATA_SOURCE, readAllOrgs, readIndex, readOrg } from "@/lib/ui/data";
import { asShown } from "@/lib/check/doubt";
import { groupCard, nameSize, stateCard, type CardTone, type GroupCard, type StateCard } from "@/lib/ui/share-card";
import type { Lang } from "@/lib/ui/strings";

export const CARD_SIZE = { width: 1200, height: 630 };

const C = { paper: "#FBF8F2", ink: "#1C2420", quiet: "#55605A", money: "#0E5A3A", green: "#DDEFE4", amber: "#FBEFD3", amberInk: "#6B4200", gray: "#ECEAE4", grayInk: "#45484A" };
const CHIP: Record<CardTone, { bg: string; fg: string }> = {
  green: { bg: C.green, fg: C.money }, amber: { bg: C.amber, fg: C.amberInk }, gray: { bg: C.gray, fg: C.grayInk },
};

function Frame({ place, children }: { place: string; children: ReactNode }) {
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: C.paper, color: C.ink, padding: "56px 72px", fontFamily: "sans-serif" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 22, height: 22, borderRadius: 11, background: C.money }} />
          <div style={{ fontSize: 40, fontWeight: 700, color: C.money }}>Owed</div>
        </div>
        <div style={{ fontSize: 28, color: C.quiet }}>{place}</div>
      </div>
      {children}
    </div>
  );
}

function Bottom({ badge, tone, foot }: { badge: string; tone: CardTone; foot: string }) {
  const chip = CHIP[tone];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: "auto" }}>
      {badge ? <div style={{ display: "flex", alignSelf: "flex-start", background: chip.bg, color: chip.fg, fontSize: 26, fontWeight: 700, padding: "10px 20px", borderRadius: 14 }}>{badge}</div> : null}
      <div style={{ fontSize: 24, color: C.quiet }}>{foot}</div>
    </div>
  );
}

function GroupImage({ card }: { card: GroupCard }) {
  return (
    <Frame place={card.place}>
      <div style={{ display: "flex", flexDirection: "column", marginTop: 36 }}>
        <div style={{ fontSize: 32, color: C.quiet }}>{card.kicker}</div>
        {card.amount ? <div style={{ fontSize: 112, fontWeight: 700, color: card.tone === "amber" ? C.amberInk : C.money, lineHeight: 1.05, letterSpacing: -2 }}>{card.amount}</div> : null}
        <div style={{ display: "flex", fontSize: nameSize(card.name), fontWeight: 700, lineHeight: 1.12, marginTop: 6 }}>
          {card.joiner ? `${card.joiner} ${card.name}` : card.name}
        </div>
      </div>
      <Bottom badge={card.badge} tone={card.tone} foot={card.foot} />
    </Frame>
  );
}

function StateImage({ card }: { card: StateCard }) {
  return (
    <Frame place="">
      <div style={{ display: "flex", flexDirection: "column", marginTop: 36 }}>
        {card.kicker ? <div style={{ fontSize: 34, color: C.quiet }}>{card.kicker}</div> : null}
        {card.amount ? <div style={{ fontSize: 128, fontWeight: 700, color: C.money, lineHeight: 1.05, letterSpacing: -3 }}>{card.amount}</div> : null}
        <div style={{ fontSize: card.line.length > 40 ? 42 : 52, fontWeight: 700, lineHeight: 1.15 }}>{card.line}</div>
      </div>
      <Bottom badge={card.badge} tone="green" foot={card.foot} />
    </Frame>
  );
}

/** The card for one group; a plain statewide card if the group is unknown (never a crash). */
export function groupCardImage(ein: string, lang: Lang): ImageResponse {
  const result = readOrg(ein);
  if (!result) return stateCardImage(lang);
  return new ImageResponse(<GroupImage card={groupCard(asShown(result), lang, DATA_SOURCE)} />, CARD_SIZE);
}

export function stateCardImage(lang: Lang): ImageResponse {
  const card = stateCard(readAllOrgs(), readIndex().fileDate, lang, DATA_SOURCE);
  return new ImageResponse(<StateImage card={card} />, CARD_SIZE);
}
