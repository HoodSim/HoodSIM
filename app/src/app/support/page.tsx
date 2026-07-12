import type { Metadata } from "next";
import Link from "next/link";
import { Mail } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { TelegramIcon, XIcon } from "@/components/icons";
import { Faq } from "@/components/faq";
import { Reveal } from "@/components/reveal";
import { copy } from "@/lib/copy";

export const metadata: Metadata = {
  title: copy.support.metaTitle,
};

function ChannelCard({
  href,
  external,
  icon,
  title,
  value,
  note,
}: {
  href: string;
  external?: boolean;
  icon: React.ReactNode;
  title: string;
  value: string;
  note: string;
}) {
  const className =
    "group relative block h-full rounded-lg border border-bone/10 bg-graphite p-6 transition-all hover:-translate-y-0.5 hover:border-volt/40";
  const body = (
    <>
      <span className="flex size-10 items-center justify-center rounded-md bg-volt/10 text-volt">
        {icon}
      </span>
      <h2 className="mt-5 font-display text-lg font-semibold text-bone">{title}</h2>
      <p className="mt-1 font-mono text-sm text-volt">{value}</p>
      <p className="mt-3 text-sm leading-relaxed text-bone/60">{note}</p>
    </>
  );
  return href.startsWith("/") ? (
    <Link href={href} className={className}>
      {body}
    </Link>
  ) : (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={className}
    >
      {body}
    </a>
  );
}

// TODO(later): wire an inbound contact flow with Resend. Note CLAUDE.md rule 3
// (no PII): a form that asks for a reply email is user-volunteered contact
// info — scope it to support only, never store it with orders.
export default function SupportPage() {
  return (
    <>
      <SiteHeader variant="subpage" />
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 pb-24 pt-28 md:pt-32">
        <Reveal>
          <p className="font-mono text-sm uppercase tracking-widest text-volt">
            {copy.support.eyebrow}
          </p>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-bone md:text-5xl">
            {copy.support.title}
          </h1>
          <p className="mt-4 max-w-2xl text-bone/70">{copy.support.sub}</p>
        </Reveal>

        <div className="mt-12 grid gap-4 md:grid-cols-3">
          <Reveal delay={0.05} className="h-full">
            <ChannelCard
              href="/support/ticket"
              icon={<Mail className="size-5" />}
              title={copy.support.channels.email.title}
              value={copy.brand.email}
              note={copy.support.channels.email.note}
            />
          </Reveal>
          <Reveal delay={0.12} className="h-full">
            <ChannelCard
              href={copy.brand.tgUrl}
              external
              icon={<TelegramIcon className="size-5" />}
              title={copy.support.channels.telegram.title}
              value={copy.brand.tgHandle}
              note={copy.support.channels.telegram.note}
            />
          </Reveal>
          <Reveal delay={0.19} className="h-full">
            <ChannelCard
              href={copy.brand.xUrl}
              external
              icon={<XIcon className="size-5" />}
              title={copy.support.channels.x.title}
              value={copy.brand.xHandle}
              note={copy.support.channels.x.note}
            />
          </Reveal>
        </div>

        <section id="faq" className="mt-20">
          <Reveal>
            <h2 className="font-display text-3xl font-bold tracking-tight text-bone">
              {copy.support.faqTitle}
            </h2>
            <div className="mt-8">
              <Faq />
            </div>
          </Reveal>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
