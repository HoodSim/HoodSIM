"use client";

import { Carousel, Card, type CardData } from "@/components/ui/apple-cards-carousel";
import { Reveal } from "@/components/reveal";
import { copy } from "@/lib/copy";

type Destination = (typeof copy.destinations.cards)[number];

function DestinationContent({ dest }: { dest: Destination }) {
  return (
    <div className="rounded-3xl border border-bone/10 bg-ink p-8 md:p-14">
      <div className="mx-auto max-w-3xl">
        <p className="font-mono text-sm text-bone/70">
          {dest.region} · {copy.destinations.modal.productSuffix}
        </p>
        <p className="mt-2 text-2xl font-semibold text-bone md:text-3xl">
          {dest.plan}
        </p>
        <p className="mt-4 text-base text-bone/70 md:text-lg">
          {copy.destinations.modal.pitch}
        </p>
        <p className="mt-6 font-mono text-bone/60">{copy.hero.steps}</p>
        <p className="mt-10 font-mono text-xs text-bone/60">
          {copy.destinations.modal.checkoutNote}
        </p>
      </div>
    </div>
  );
}

export function Destinations() {
  const cards = copy.destinations.cards.map((dest, index) => {
    const card: CardData = {
      src: dest.src,
      category: dest.region,
      title: dest.city,
      content: <DestinationContent dest={dest} />,
    };
    return <Card key={dest.slug} card={card} index={index} layout />;
  });

  return (
    <section id="destinations" className="py-16 md:py-24">
      <Reveal className="mx-auto max-w-7xl px-4 md:px-6">
        <p className="font-mono text-sm uppercase tracking-widest text-volt">
          {copy.destinations.eyebrow}
        </p>
        <h2 className="mt-4 font-display text-4xl font-bold tracking-tight text-bone md:text-5xl">
          {copy.destinations.title}
        </h2>
      </Reveal>
      <Carousel items={cards} />
    </section>
  );
}
