// Draws a per-page share card (1200x630) in the same look as components/share/ShareCard.tsx (same colors and layout).
// next/og draws a small subset of CSS: every box with more than one child needs display: flex.
import { ImageResponse } from "next/og";
import { CARD_SIZE } from "@/components/share/ShareCard";
import type { Lang } from "@/lib/ui/strings";
import { loadPageCardData } from "./load";
import { pageCard, type PageCard, type PageKey } from "./page-cards";

const C = { paper: "#FBF8F2", ink: "#1C2420", quiet: "#55605A", money: "#0E5A3A", green: "#DDEFE4" };

function Card({ card }: { card: PageCard }) {
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: C.paper, color: C.ink, padding: "56px 72px", fontFamily: "sans-serif" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: 22, height: 22, borderRadius: 11, background: C.money }} />
        <div style={{ fontSize: 40, fontWeight: 700, color: C.money }}>Owed</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", marginTop: 36 }}>
        <div style={{ fontSize: 34, color: C.quiet }}>{card.kicker}</div>
        {card.amount ? <div style={{ fontSize: 120, fontWeight: 700, color: C.money, lineHeight: 1.05, letterSpacing: -3 }}>{card.amount}</div> : null}
        <div style={{ fontSize: card.line.length > 50 ? 40 : 48, fontWeight: 700, lineHeight: 1.15 }}>{card.line}</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: "auto" }}>
        {card.badge ? <div style={{ display: "flex", alignSelf: "flex-start", background: C.green, color: C.money, fontSize: 26, fontWeight: 700, padding: "10px 20px", borderRadius: 14 }}>{card.badge}</div> : null}
        <div style={{ fontSize: 24, color: C.quiet }}>{card.foot}</div>
      </div>
    </div>
  );
}

export function pageCardFor(page: PageKey, lang: Lang): PageCard {
  return pageCard(page, loadPageCardData(), lang);
}

export function pageCardImage(page: PageKey, lang: Lang): ImageResponse {
  return new ImageResponse(<Card card={pageCardFor(page, lang)} />, CARD_SIZE);
}
