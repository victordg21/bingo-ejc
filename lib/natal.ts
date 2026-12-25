import "server-only";
import cardsData from "@/data/cards.json";
import participants from "@/data/natal.json";
import { formatCardCode } from "@/lib/access-code";
import type { Card, CardsFile } from "@/lib/types";

/** Only the cards handed out for the Christmas bingo, not the whole deck. */
export function natalCards(): Card[] {
  const inPlay = new Set(participants.map((p) => formatCardCode(p.card)));
  return (cardsData as CardsFile).cards.filter((c) => inPlay.has(c.code));
}
