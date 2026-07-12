"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { Logo } from "@/components/logo";
import { SectionLink } from "@/components/section-link";
import { TelegramIcon, XIcon } from "@/components/icons";
import { WalletMenu } from "@/components/wallet/wallet-menu";
import { copy } from "@/lib/copy";
import { useReducedMotionPref } from "@/lib/use-reduced-motion";

const REVEAL_AFTER_PX = 520;

type Variant = "landing" | "subpage" | "app";

const navLinkClass = "text-sm text-bone/70 transition-colors hover:text-bone";

function LandingNav() {
  return (
    <>
      {copy.header.nav.map((item) =>
        item.href.startsWith("#") ? (
          <SectionLink
            key={item.href}
            href={item.href as `#${string}`}
            className={navLinkClass}
          >
            {item.label}
          </SectionLink>
        ) : (
          <Link key={item.href} href={item.href} className={navLinkClass}>
            {item.label}
          </Link>
        )
      )}
    </>
  );
}

function SubpageNav({ pathname }: { pathname: string }) {
  return (
    <>
      {copy.header.subNav.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={pathname === item.href ? "page" : undefined}
          className={`text-sm transition-colors hover:text-bone ${
            pathname === item.href ? "text-bone" : "text-bone/70"
          }`}
        >
          {item.label}
        </Link>
      ))}
    </>
  );
}

function AppNav({ pathname }: { pathname: string }) {
  return (
    <>
      {copy.header.appNav.map((item) => {
        if (item.kind === "dashboard") {
          return pathname === "/app" ? (
            <button
              key={item.label}
              type="button"
              onClick={() => window.scrollTo({ top: 0 })}
              className={`cursor-pointer ${navLinkClass} text-bone`}
              aria-current="page"
            >
              {item.label}
            </button>
          ) : (
            <Link key={item.label} href="/app" className={navLinkClass}>
              {item.label}
            </Link>
          );
        }
        if (item.kind === "disabled") {
          return (
            <span
              key={item.label}
              aria-disabled="true"
              title="Soon"
              className="cursor-not-allowed text-sm text-bone/30"
            >
              {item.label}
            </span>
          );
        }
        // inert (History): visible, not wired up yet
        return (
          <span key={item.label} className="cursor-default text-sm text-bone/70">
            {item.label}
          </span>
        );
      })}
    </>
  );
}

/**
 * Site header, three variants:
 * - landing: hides over the hero, slides in past the fold; section nav
 * - subpage: always visible; page nav (Home/Support/Whitepaper/legal)
 * - app: always visible; Dashboard/History/$SIM nav + wallet control
 *   instead of the Get eSIM CTA
 */
export function SiteHeader({ variant = "landing" }: { variant?: Variant }) {
  const alwaysVisible = variant !== "landing";
  const [show, setShow] = useState(alwaysVisible);
  const reducedMotion = useReducedMotionPref();
  const pathname = usePathname();

  useEffect(() => {
    if (alwaysVisible) return;
    let ticking = false;
    const update = () => {
      setShow(window.scrollY > REVEAL_AFTER_PX);
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [alwaysVisible]);

  return (
    <motion.header
      initial={false}
      animate={{ y: show ? 0 : -80, opacity: show ? 1 : 0 }}
      transition={{ duration: reducedMotion || alwaysVisible ? 0 : 0.28, ease: "easeOut" }}
      className={`fixed inset-x-0 top-0 z-50 border-b border-bone/10 bg-ink/80 backdrop-blur-md ${
        show ? "" : "pointer-events-none"
      }`}
      aria-hidden={!show}
      // inert removes the hidden header's links from the tab order — without
      // it, keyboard users tab through invisible controls at scroll 0.
      inert={!show || undefined}
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-6">
        {alwaysVisible ? (
          <Link href="/" aria-label={`${copy.brand.name} — home`} className="shrink-0">
            <Logo />
          </Link>
        ) : (
          <button
            type="button"
            aria-label={`${copy.brand.name} — back to top`}
            className="shrink-0 cursor-pointer"
            onClick={() => window.scrollTo({ top: 0 })}
          >
            <Logo />
          </button>
        )}

        <div className="hidden items-center gap-8 md:flex">
          {variant === "landing" && <LandingNav />}
          {variant === "subpage" && <SubpageNav pathname={pathname} />}
          {variant === "app" && <AppNav pathname={pathname} />}
        </div>

        <div className="flex items-center gap-3">
          <a
            href={copy.brand.xUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${copy.brand.name} on X`}
            className="flex size-9 items-center justify-center rounded-md text-bone/70 transition-colors hover:bg-bone/5 hover:text-bone"
          >
            <XIcon className="size-4" />
          </a>
          <a
            href={copy.brand.tgUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${copy.brand.name} on Telegram`}
            className="flex size-9 items-center justify-center rounded-md text-bone/70 transition-colors hover:bg-bone/5 hover:text-bone"
          >
            <TelegramIcon className="size-4" />
          </a>
          {variant === "app" ? (
            <WalletMenu />
          ) : (
            <Link
              href={copy.header.ctaHref}
              className="rounded-md bg-volt px-4 py-2 text-sm font-semibold text-ink transition-opacity hover:opacity-90 focus-visible:outline-volt"
            >
              {copy.header.cta}
            </Link>
          )}
        </div>
      </nav>
    </motion.header>
  );
}
