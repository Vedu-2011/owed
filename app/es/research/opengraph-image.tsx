// Share card for /es/research: real numbers from the data files (app/_og/page-cards.ts).
import { CARD_SIZE } from "@/components/share/ShareCard";
import { pageCardFor, pageCardImage } from "@/app/_og/PageCardImage";

export const alt = pageCardFor("research", "es").alt;
export const size = CARD_SIZE;
export const contentType = "image/png";

export default function Image() {
  return pageCardImage("research", "es");
}
