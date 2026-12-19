// Share card for /es/explore: real numbers from the data files (app/_og/page-cards.ts).
import { CARD_SIZE } from "@/components/share/ShareCard";
import { pageCardFor, pageCardImage } from "@/app/_og/PageCardImage";

export const alt = pageCardFor("explore", "es").alt;
export const size = CARD_SIZE;
export const contentType = "image/png";

export default function Image() {
  return pageCardImage("explore", "es");
}
