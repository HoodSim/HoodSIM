"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { copy } from "@/lib/copy";

async function writeClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to legacy path
  }
  // Fallback for non-secure contexts / older browsers.
  try {
    const el = document.createElement("textarea");
    el.value = text;
    el.setAttribute("readonly", "");
    el.style.position = "fixed";
    el.style.opacity = "0";
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(el);
    return ok;
  } catch {
    return false;
  }
}

/**
 * "CA: TBA" pill. Clicking copies the contract-address value to the clipboard
 * and raises a bottom-right toast. Machine-flavored, so mono type (§9).
 */
export function CopyContractButton() {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const { label, value, copyAria, copiedPrefix } = copy.hero.ca;

  const onClick = async () => {
    const ok = await writeClipboard(value);
    if (!ok) return;
    setCopied(true);
    toast(`${copiedPrefix} ${value}`);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${copyAria} (${value})`}
      className="group inline-flex items-center gap-2 rounded-md border border-volt/40 bg-volt/5 px-3 py-1.5 font-mono text-sm text-bone transition-colors hover:border-volt/70 hover:bg-volt/10 focus-visible:outline-volt"
    >
      <span className="text-bone/70">{label}</span>
      <span className="font-medium text-volt">{value}</span>
      {copied ? (
        <Check className="size-3.5 text-volt" strokeWidth={2.5} aria-hidden="true" />
      ) : (
        <Copy
          className="size-3.5 text-bone/40 transition-colors group-hover:text-bone/70"
          aria-hidden="true"
        />
      )}
    </button>
  );
}
