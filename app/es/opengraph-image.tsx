// Statewide share card for the home page (and any page without its own card): Confirmed matches only.
import { CARD_SIZE, stateCardImage } from "@/components/share/ShareCard";
import { CARD_WORDS } from "@/lib/ui/share-card";

export const alt = CARD_WORDS.es.alt.home;
export const size = CARD_SIZE;
export const contentType = "image/png";

export default function Image() {
  return stateCardImage("es");
}
