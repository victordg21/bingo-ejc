import { notFound } from "next/navigation";
import cardsData from "@/data/cards.json";
import participants from "@/data/natal.json";
import JogarClient from "@/components/JogarClient";
import { formatCardCode } from "@/lib/access-code";
import type { CardsFile } from "@/lib/types";

type Props = { params: { slug: string } };

export const dynamicParams = false;

export function generateStaticParams() {
  return participants.map(({ slug }) => ({ slug }));
}

export function generateMetadata({ params }: Props) {
  const p = participants.find((x) => x.slug === params.slug);
  return {
    title: `${p?.name ?? "Cartela"} — Bingo de Natal em Formosa`,
    robots: { index: false, follow: false },
  };
}

export default function NatalParticipantPage({ params }: Props) {
  const p = participants.find((x) => x.slug === params.slug);
  if (!p) notFound();

  // Only the cards in play here, so "Ganhadores" ignores the rest of the deck.
  const inPlay = new Set(participants.map((x) => formatCardCode(x.card)));
  const cards = (cardsData as CardsFile).cards.filter((c) => inPlay.has(c.code));

  return (
    <JogarClient
      cards={cards}
      participant={{
        id: p.slug,
        name: p.name,
        access_code: "",
        card_codes: [p.card],
        tier: "live",
      }}
    />
  );
}
