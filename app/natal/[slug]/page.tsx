import { notFound } from "next/navigation";
import participants from "@/data/natal.json";
import JogarClient from "@/components/JogarClient";
import { natalCards } from "@/lib/natal";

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

  return (
    <JogarClient
      cards={natalCards()}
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
