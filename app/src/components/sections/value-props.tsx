import { Fingerprint, Globe, QrCode, Wallet, type LucideIcon } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { QrSvg } from "@/components/qr-svg";
import { copy } from "@/lib/copy";

const ICONS: Record<string, LucideIcon> = {
  fingerprint: Fingerprint,
  wallet: Wallet,
  qr: QrCode,
  globe: Globe,
};

export function ValueProps() {
  return (
    <section id="features" className="py-16 md:py-28">
      <div className="mx-auto max-w-xl px-6 md:max-w-6xl">
        <div className="grid items-center gap-12 md:grid-cols-2 md:gap-12 lg:grid-cols-5 lg:gap-24">
          <Reveal className="lg:col-span-2">
            <div className="md:pr-6 lg:pr-0">
              <p className="font-mono text-sm uppercase tracking-widest text-volt">
                {copy.features.eyebrow}
              </p>
              <h2 className="mt-4 font-display text-4xl font-bold tracking-tight text-bone lg:text-5xl">
                {copy.features.title}
              </h2>
              <p className="mt-6 text-bone/70">{copy.features.sub}</p>
            </div>
            <ul className="mt-8 divide-y divide-bone/10 border-y border-bone/10">
              {copy.features.items.map((item) => {
                const Icon = ICONS[item.icon] ?? Globe;
                return (
                  <li key={item.text} className="flex items-center gap-3 py-3 text-bone/90">
                    <Icon className="size-5 shrink-0 text-volt" />
                    {item.text}
                  </li>
                );
              })}
            </ul>
          </Reveal>
          <Reveal delay={0.12} className="lg:col-span-3">
            <QrSvg className="mx-auto w-full max-w-[420px]" label="Delivered eSIM QR code" />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
