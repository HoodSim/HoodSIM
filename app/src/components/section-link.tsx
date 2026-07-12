"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * In-page section link that scrolls without writing a #hash into the URL.
 * Off the homepage it degrades to a normal link back to "/". Modified clicks
 * (new tab, etc.) keep native behavior. Smoothness comes from the CSS
 * `scroll-behavior` rules in globals.css, which also respect reduced motion.
 */
export function SectionLink({
  href,
  className,
  children,
}: {
  href: `#${string}`;
  className?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  if (pathname !== "/") {
    // Keep the fragment so Next scrolls to the section after navigating home
    // (scroll-margin-top in globals.css handles the fixed-header offset).
    return (
      <Link href={`/${href}`} className={className}>
        {children}
      </Link>
    );
  }

  return (
    <a
      href={href}
      className={className}
      onClick={(event) => {
        if (
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey ||
          event.button !== 0
        ) {
          return;
        }
        event.preventDefault();
        const target = document.querySelector<HTMLElement>(href);
        if (!target) return;
        target.scrollIntoView();
        // Native hash navigation moves sequential focus to the target;
        // mirror that so keyboard users aren't left back at the link.
        if (!target.hasAttribute("tabindex")) {
          target.setAttribute("tabindex", "-1");
        }
        target.focus({ preventScroll: true });
      }}
    >
      {children}
    </a>
  );
}
