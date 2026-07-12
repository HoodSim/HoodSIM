import Link from "next/link";
import { Logo } from "@/components/logo";
import { SectionLink } from "@/components/section-link";
import { GithubIcon, TelegramIcon, XIcon } from "@/components/icons";
import { copy } from "@/lib/copy";

function FooterColumn({
  column,
}: {
  column: { label: string; links: readonly { label: string; href: string; section: boolean }[] };
}) {
  return (
    <nav aria-label={column.label}>
      <h3 className="font-mono text-xs uppercase tracking-widest text-bone/60">
        {column.label}
      </h3>
      <ul className="mt-4 space-y-3">
        {column.links.map((link) => (
          <li key={link.href}>
            {link.section ? (
              <SectionLink
                href={link.href as `#${string}`}
                className="text-sm text-bone/70 transition-colors hover:text-bone"
              >
                {link.label}
              </SectionLink>
            ) : (
              <Link
                href={link.href}
                className="text-sm text-bone/70 transition-colors hover:text-bone"
              >
                {link.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Site footer. Carries the §2 independence disclaimer on every page. */
export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-bone/10 bg-ink">
      <div className="relative z-10 mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="max-w-sm lg:col-span-2">
            <Logo />
            <p className="mt-4 text-bone/60">{copy.footer.tagline}</p>
            <div className="mt-6 flex items-center gap-2">
              <a
                href={copy.brand.xUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${copy.brand.name} on X`}
                className="flex size-10 items-center justify-center rounded-md border border-bone/10 text-bone/70 transition-colors hover:border-bone/25 hover:text-bone"
              >
                <XIcon className="size-4" />
              </a>
              <a
                href={copy.brand.tgUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${copy.brand.name} on Telegram`}
                className="flex size-10 items-center justify-center rounded-md border border-bone/10 text-bone/70 transition-colors hover:border-bone/25 hover:text-bone"
              >
                <TelegramIcon className="size-4" />
              </a>
              <a
                href={copy.brand.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${copy.brand.name} on GitHub`}
                className="flex size-10 items-center justify-center rounded-md border border-bone/10 text-bone/70 transition-colors hover:border-bone/25 hover:text-bone"
              >
                <GithubIcon className="size-4" />
              </a>
            </div>
            <a
              href={`mailto:${copy.brand.email}`}
              className="mt-4 block w-fit font-mono text-sm text-bone/70 transition-colors hover:text-bone"
            >
              {copy.brand.email}
            </a>
          </div>

          <FooterColumn column={copy.footer.columns.product} />
          <FooterColumn column={copy.footer.columns.company} />
        </div>

        {/* signal-bar motif divider */}
        <div className="mt-14 flex items-end gap-1" aria-hidden="true">
          {[4, 8, 12, 16].map((h) => (
            <span key={h} style={{ height: h }} className="w-1.5 rounded-sm bg-volt/70" />
          ))}
          <span className="ml-3 mb-0.5 h-px flex-1 bg-bone/10" />
        </div>

        <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <p className="font-mono text-xs text-bone/60">{copy.footer.copyright}</p>
          <p className="max-w-xl text-xs leading-relaxed text-bone/60 md:text-right">
            {copy.footer.independence}
          </p>
        </div>
      </div>

      {/* decorative watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -bottom-[0.18em] select-none text-center font-display text-[21vw] font-bold leading-none tracking-tight text-bone/[0.035]"
      >
        {copy.brand.name}
      </div>
    </footer>
  );
}
