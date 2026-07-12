import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { HeroParallax } from "@/components/ui/hero-parallax";
import { ValueProps } from "@/components/sections/value-props";
import { HowItWorks } from "@/components/sections/how-it-works";
import { TokenSection } from "@/components/sections/token";
import { Destinations } from "@/components/sections/destinations";
import { copy } from "@/lib/copy";

export default function Home() {
  const products = copy.planCards.map((plan) => ({
    title: plan.title,
    link: plan.link,
    thumbnail: `/cards/${plan.slug}.svg`,
  }));

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <HeroParallax products={products} />
        <ValueProps />
        <HowItWorks />
        <TokenSection />
        <Destinations />
      </main>
      <SiteFooter />
    </>
  );
}
