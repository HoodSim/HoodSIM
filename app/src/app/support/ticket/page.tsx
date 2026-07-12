import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Reveal } from "@/components/reveal";
import { TicketForm } from "@/components/ticket-form";
import { copy } from "@/lib/copy";

export const metadata: Metadata = {
  title: copy.ticket.metaTitle,
};

export default function TicketPage() {
  return (
    <>
      <SiteHeader variant="subpage" />
      <main className="mx-auto w-full max-w-2xl flex-1 px-6 pb-24 pt-28 md:pt-32">
        <Reveal>
          <p className="font-mono text-sm uppercase tracking-widest text-volt">
            {copy.ticket.eyebrow}
          </p>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-bone md:text-5xl">
            {copy.ticket.title}
          </h1>
          <p className="mt-4 text-bone/70">{copy.ticket.sub}</p>
        </Reveal>
        <Reveal delay={0.1} className="mt-10">
          <TicketForm />
        </Reveal>
      </main>
      <SiteFooter />
    </>
  );
}
