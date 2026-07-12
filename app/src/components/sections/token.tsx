import {
  Flame,
  HandCoins,
  Layers,
  Percent,
  type LucideIcon,
} from "lucide-react";
import { CopyContractButton } from "@/components/copy-contract-button";
import { Reveal } from "@/components/reveal";
import { TickCard } from "@/components/ui/tick-card";
import { copy } from "@/lib/copy";

const ICONS: Record<string, LucideIcon> = {
  percent: Percent,
  cashback: HandCoins,
  stake: Layers,
  burn: Flame,
};

/**
 * $SIM token section (§10 override, 2026-07-11). Holder benefits are
 * utility/discount framing ONLY — the disclaimer line is non-negotiable.
 */
export function TokenSection() {
  const t = copy.token;
  return (
    <section id="token" className="py-16 md:py-28">
      <div className="mx-auto max-w-2xl px-6 lg:max-w-5xl">
        <Reveal className="mx-auto mb-10 max-w-2xl text-center">
          <p className="font-mono text-sm uppercase tracking-widest text-volt">
            {t.eyebrow}
          </p>
          <h2 className="mt-4 font-display text-4xl font-bold tracking-tight text-bone lg:text-5xl">
            {t.title}
          </h2>
          <p className="mt-4 text-bone/70">{t.sub}</p>
        </Reveal>

        <div className="grid gap-4 lg:grid-cols-5">
          {/* ticker card */}
          <Reveal className="lg:col-span-2">
            <TickCard className="flex h-full flex-col justify-between p-8">
              <div>
                <p
                  aria-hidden="true"
                  className="font-display text-6xl font-bold tracking-tight text-volt md:text-7xl"
                >
                  {t.ticker}
                </p>
                <p className="mt-3 font-mono text-sm text-bone/60">{t.chainLine}</p>
                <div className="mt-6">
                  <CopyContractButton />
                </div>
              </div>
              <div className="mt-10 space-y-2 border-t border-bone/10 pt-4">
                <p className="font-mono text-xs leading-relaxed text-bone/60">
                  {t.antiFake}
                </p>
                <p className="text-xs leading-relaxed text-bone/60">{t.disclaimer}</p>
              </div>
            </TickCard>
          </Reveal>

          {/* benefits grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-3">
            {t.benefits.map((benefit, index) => {
              const Icon = ICONS[benefit.icon] ?? Percent;
              return (
                <Reveal key={benefit.title} delay={0.06 * (index + 1)} className="h-full">
                  <TickCard className="h-full p-6 transition-transform duration-200 hover:-translate-y-0.5">
                    <span className="flex size-10 items-center justify-center rounded-md bg-volt/10 text-volt">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-5 font-display text-lg font-semibold text-bone">
                      {benefit.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-bone/60">
                      {benefit.body}
                    </p>
                  </TickCard>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
