import { cn } from "@/lib/utils";
import { copy } from "@/lib/copy";

/**
 * HoodSIM brand mark — the @hoodsimcc avatar (hooded figure in a SIM card,
 * lime on black). Served from /brand/logo.png (derived from src/app/icon.png).
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- small static brand asset; next/image adds no value at this size
    <img
      src="/brand/logo.png"
      alt={`${copy.brand.name} logo`}
      width={28}
      height={28}
      className={cn("size-7 rounded-md", className)}
    />
  );
}

/** Mark + wordmark lockup for the header. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2", className)}>
      <LogoMark />
      <span className="font-display text-lg font-bold tracking-tight text-bone">
        {copy.brand.name}
      </span>
    </span>
  );
}
