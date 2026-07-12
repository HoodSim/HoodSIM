"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown, Copy, ExternalLink, LogOut, Wallet } from "lucide-react";
import { useConnection, useConfig, useDisconnect } from "wagmi";
import { useToast } from "@/components/ui/toast";
import { useOutsideClick } from "@/hooks/use-outside-click";
import { copy as copyText } from "@/lib/copy";
import { explorerAddressUrl, shortAddress } from "@/lib/wagmi";
import { useMounted } from "@/lib/use-reduced-motion";

async function writeClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/**
 * /app header wallet control. Disconnected: a "0x00000" pill that scrolls
 * to the connect UI. Connected: abbreviated address opening a menu with
 * the full address (copy), explorer link, and a red Disconnect.
 *
 * Disconnect is a FULL teardown (user requirement, double-checked):
 * wagmi disconnect (clears persisted connection so /app won't
 * auto-reconnect) + best-effort wallet_revokePermissions (so MetaMask
 * itself forgets the site) + toast + redirect to the landing page.
 */
export function WalletMenu() {
  const mounted = useMounted();
  const { address, status, connector } = useConnection();
  const { disconnectAsync } = useDisconnect();
  const config = useConfig();
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  useOutsideClick(menuRef, () => setOpen(false));

  const t = copyText.wallet;

  const onDisconnect = async () => {
    setOpen(false);
    // Best-effort: ask the wallet to revoke the site's account permission
    // entirely (supported by MetaMask; ignored elsewhere).
    try {
      const provider = (await connector?.getProvider?.()) as
        | { request?: (args: { method: string; params?: unknown[] }) => Promise<unknown> }
        | undefined;
      await provider?.request?.({
        method: "wallet_revokePermissions",
        params: [{ eth_accounts: {} }],
      });
    } catch {
      // wallet doesn't support revocation — wagmi teardown below still
      // guarantees we never auto-reconnect.
    }
    try {
      await disconnectAsync();
    } catch {
      // even if the connector throws, clear every persisted connection
    }
    // Belt and braces: drop any remaining wagmi connection state.
    config.setState((state) => ({
      ...state,
      connections: new Map(),
      current: null,
      status: "disconnected",
    }));
    toast(t.menu.disconnectedToast);
    router.push("/");
  };

  if (!mounted || status !== "connected" || !address) {
    return (
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0 })}
        className="rounded-md bg-volt px-4 py-2 font-mono text-sm font-semibold text-ink transition-opacity hover:opacity-90"
      >
        {t.placeholder}
      </button>
    );
  }

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-2 rounded-md border border-volt/40 bg-volt/10 px-3 py-2 font-mono text-sm text-volt transition-colors hover:bg-volt/15"
      >
        <Wallet className="size-4" aria-hidden="true" />
        {shortAddress(address)}
        <ChevronDown
          className={`size-3.5 transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            role="menu"
            className="absolute right-0 top-full z-50 mt-2 w-72 rounded-lg border border-bone/15 bg-graphite p-2 shadow-2xl shadow-black/50"
          >
            <button
              type="button"
              role="menuitem"
              onClick={async () => {
                if (await writeClipboard(address)) {
                  setCopied(true);
                  toast(t.menu.copiedToast);
                  window.setTimeout(() => setCopied(false), 1500);
                }
              }}
              className="flex w-full items-center gap-2 rounded-md px-3 py-2.5 text-left transition-colors hover:bg-bone/5"
            >
              {copied ? (
                <Check className="size-4 shrink-0 text-volt" aria-hidden="true" />
              ) : (
                <Copy className="size-4 shrink-0 text-bone/60" aria-hidden="true" />
              )}
              <span className="min-w-0">
                <span className="block text-xs text-bone/60">{t.menu.copy}</span>
                <span className="block break-all font-mono text-xs text-bone">
                  {address}
                </span>
              </span>
            </button>

            <a
              role="menuitem"
              href={explorerAddressUrl(address)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center gap-2 rounded-md px-3 py-2.5 text-sm text-bone/80 transition-colors hover:bg-bone/5 hover:text-bone"
            >
              <ExternalLink className="size-4 text-bone/60" aria-hidden="true" />
              {t.menu.explorer}
            </a>

            <div className="mx-2 my-1 border-t border-bone/10" />

            <button
              type="button"
              role="menuitem"
              onClick={onDisconnect}
              className="flex w-full items-center gap-2 rounded-md px-3 py-2.5 text-sm text-red-400 transition-colors hover:bg-red-400/10"
            >
              <LogOut className="size-4" aria-hidden="true" />
              {t.menu.disconnect}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
