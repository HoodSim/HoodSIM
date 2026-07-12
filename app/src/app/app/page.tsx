import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Reveal } from "@/components/reveal";
import { Dashboard } from "@/components/app/dashboard";
import { copy } from "@/lib/copy";

export const metadata: Metadata = {
  title: copy.appPage.metaTitle,
};

// Store preview. TODO(M3): wallet connect (wagmi/WalletConnect), real quotes,
// and HoodSIMPayments checkout replace the simulated flow in <Dashboard/>.
export default function AppPage() {
  return (
    <>
      <SiteHeader variant="app" />
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 pb-24 pt-28 md:pt-32">
        <Reveal>
          <p className="font-mono text-sm uppercase tracking-widest text-volt">
            {copy.appPage.eyebrow}
          </p>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-bone md:text-5xl">
            {copy.appPage.title}
          </h1>
          <p className="mt-4 max-w-2xl text-bone/70">{copy.appPage.sub}</p>
        </Reveal>
        <Reveal delay={0.1} className="mt-10">
          <Dashboard />
        </Reveal>
      </main>
      <SiteFooter />
    </>
  );
}
