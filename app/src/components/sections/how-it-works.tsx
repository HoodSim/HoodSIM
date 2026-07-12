import {
  Coins,
  CreditCard,
  Fingerprint,
  Mail,
  MapPin,
  User,
  type LucideIcon,
} from "lucide-react";
import { CardContent, CardHeader } from "@/components/ui/card";
import { TickCard } from "@/components/ui/tick-card";
import { Reveal } from "@/components/reveal";
import { copy } from "@/lib/copy";

const ICONS: Record<string, LucideIcon> = { map: MapPin, coins: Coins };

function CardHeading({
  icon,
  kicker,
  title,
}: {
  icon: string;
  kicker: string;
  title: string;
}) {
  const Icon = ICONS[icon] ?? MapPin;
  return (
    <div className="p-6">
      <span className="flex items-center gap-2 font-mono text-sm text-bone/60">
        <Icon className="size-4 text-volt" />
        {kicker}
      </span>
      <p className="mt-8 text-2xl font-semibold text-bone">{title}</p>
    </div>
  );
}

/** Coverage: Earth at night (NASA Black Marble, public domain). */
function CoverageVisual() {
  return (
    <div className="relative aspect-[76/50] overflow-hidden rounded-md">
      {/* eslint-disable-next-line @next/next/no-img-element -- local static asset */}
      <img
        src="/img/coverage-night.jpg"
        alt={copy.bento.cards.plan.mapAlt}
        className="absolute inset-0 h-full w-full object-cover"
        loading="lazy"
      />
      <span className="absolute bottom-3 right-4 rounded bg-ink/70 px-2 py-0.5 font-mono text-xs text-bone/80 backdrop-blur-sm">
        {copy.bento.cards.plan.mapCaption}
      </span>
    </div>
  );
}

/** Pay: any token routed to a stablecoin settlement leg. */
function SwapVisual() {
  const tokens = ["ETH", "USDC", "USDT", "WBTC", "DEGEN"];
  return (
    <div className="flex aspect-[76/50] flex-col items-center justify-center gap-4 px-6">
      <div className="flex flex-wrap justify-center gap-3">
        {tokens.map((t) => (
          <div key={t} className="flex flex-col items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element -- local static token icons */}
            <img
              src={`/tokens/${t.toLowerCase()}.png`}
              alt=""
              width={28}
              height={28}
              className="size-7 rounded-full"
              loading="lazy"
            />
            <span className="rounded-full border border-bone/15 bg-ink px-3 py-1 font-mono text-xs text-bone/70">
              {t}
            </span>
          </div>
        ))}
      </div>
      <div className="font-mono text-xs text-bone/60">any token ↓ 0x</div>
      <span className="rounded-full border border-volt/40 bg-volt/10 px-4 py-1.5 font-mono text-sm font-medium text-volt">
        USDC settlement
      </span>
    </div>
  );
}

/** The PII we never collect: each chip carries its own struck-out icon. */
const EXCLUDED_ICONS: Record<string, LucideIcon> = {
  Name: User,
  Email: Mail,
  ID: Fingerprint,
  Card: CreditCard,
};

function ExcludedChip({ label }: { label: string }) {
  const Icon = EXCLUDED_ICONS[label] ?? User;
  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className="relative flex size-12 items-center justify-center rounded-full border border-dashed border-bone/25"
        style={{
          backgroundImage:
            "repeating-linear-gradient(-45deg,rgba(232,230,225,0.10),rgba(232,230,225,0.10) 1px,transparent 1px,transparent 5px)",
        }}
        aria-hidden="true"
      >
        <Icon className="size-5 text-bone/50" />
        {/* the redaction slash */}
        <span className="absolute h-px w-8 -rotate-45 rounded bg-volt/70" />
      </div>
      <span className="font-mono text-sm text-bone/60 line-through decoration-volt/70">
        {label}
      </span>
    </div>
  );
}

export function HowItWorks() {
  const { plan, pay, privacy } = copy.bento.cards;
  return (
    <section id="how" className="py-16 md:py-28">
      <div className="mx-auto max-w-2xl px-6 lg:max-w-5xl">
        <Reveal className="mx-auto mb-10 max-w-2xl text-center">
          <p className="font-mono text-sm uppercase tracking-widest text-volt">
            {copy.bento.eyebrow}
          </p>
          <h2 className="mt-4 font-display text-4xl font-bold tracking-tight text-bone lg:text-5xl">
            {copy.bento.title}
          </h2>
        </Reveal>

        <div className="mx-auto grid gap-4 lg:grid-cols-2">
          <Reveal>
            <TickCard className="h-full">
              <CardHeader className="pb-3">
                <CardHeading icon={plan.icon} kicker={plan.kicker} title={plan.title} />
              </CardHeader>
              <div className="relative mb-6 border-t border-dashed border-bone/10 sm:mb-0">
                <div className="p-1 px-6">
                  <CoverageVisual />
                </div>
              </div>
            </TickCard>
          </Reveal>

          <Reveal delay={0.1}>
            <TickCard className="h-full">
              <CardHeader className="pb-3">
                <CardHeading icon={pay.icon} kicker={pay.kicker} title={pay.title} />
              </CardHeader>
              <CardContent>
                <div className="relative mb-6 border-t border-dashed border-bone/10 pt-2 sm:mb-0">
                  <SwapVisual />
                </div>
              </CardContent>
            </TickCard>
          </Reveal>

          <Reveal className="lg:col-span-2">
            <TickCard className="p-6">
              <p className="mx-auto my-6 max-w-md text-balance text-center text-2xl font-semibold text-bone">
                {privacy.title}
              </p>
              <div className="flex flex-wrap justify-center gap-8">
                {privacy.excluded.map((label) => (
                  <ExcludedChip key={label} label={label} />
                ))}
              </div>
              <p className="mx-auto mt-8 max-w-md text-center text-sm text-bone/70">
                {privacy.caption}
              </p>
            </TickCard>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
