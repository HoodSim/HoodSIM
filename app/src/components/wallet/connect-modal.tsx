"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { motion } from "motion/react";
import { Wallet } from "lucide-react";
import { useConnect, useConnection } from "wagmi";
import { copy } from "@/lib/copy";
import { chain } from "@/lib/wagmi";
import { useMounted } from "@/lib/use-reduced-motion";

/**
 * Fullscreen wallet gate: fixed overlay that blurs the ENTIRE viewport
 * (header included), locks page scroll, and centers the provider picker
 * in the user's face until a wallet connects. Injected EVM providers only
 * (EIP-6963: MetaMask, Rabby…), Robinhood Chain only.
 */
export function ConnectModal() {
  const { connectors, connect, isPending, error } = useConnect();
  const { status } = useConnection();
  const mounted = useMounted();
  const t = copy.wallet.modal;

  // No scrolling the store until a wallet is connected.
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  // Deduplicate: with EIP-6963 discovery wagmi lists both the generic
  // "Injected" fallback and each discovered provider; hide the generic one
  // when a real provider was announced.
  const discovered = connectors.filter((c) => c.id !== "injected");
  const list = discovered.length > 0 ? discovered : connectors;

  // Portal to <body>: ancestors animate with transforms (Reveal), which
  // would otherwise become the containing block for position:fixed and
  // pin this overlay inside the page flow instead of the viewport.
  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-ink/60 p-4 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        role="dialog"
        aria-modal="false"
        aria-label={t.title}
        className="w-full max-w-sm rounded-xl border border-bone/15 bg-graphite p-6 shadow-2xl shadow-black/50"
      >
        <span className="flex size-10 items-center justify-center rounded-md bg-volt/10 text-volt">
          <Wallet className="size-5" aria-hidden="true" />
        </span>
        <h2 className="mt-4 font-display text-xl font-semibold text-bone">
          {t.title}
        </h2>
        <p className="mt-1 text-sm text-bone/60">{t.sub}</p>

        <div className="mt-5 grid gap-2">
          {mounted && list.length === 0 && (
            <div className="rounded-md border border-dashed border-bone/20 p-4 text-sm">
              <p className="text-bone/80">{t.noWallet}</p>
              <p className="mt-1 text-bone/50">{t.noWalletHint}</p>
            </div>
          )}
          {mounted &&
            list.map((connector) => (
              <button
                key={connector.uid}
                type="button"
                disabled={isPending || status === "connecting"}
                // chainId pins the session to Robinhood Chain — wagmi
                // switches (or adds) the network during connect.
                onClick={() => connect({ connector, chainId: chain.id })}
                className="flex items-center gap-3 rounded-md border border-bone/15 bg-ink px-4 py-3 text-left text-sm font-medium text-bone transition-colors hover:border-volt/50 disabled:opacity-60"
              >
                {connector.icon ? (
                  // eslint-disable-next-line @next/next/no-img-element -- wallet-provided data/https icon
                  <img src={connector.icon} alt="" className="size-6 rounded" />
                ) : (
                  <Wallet className="size-5 text-bone/60" aria-hidden="true" />
                )}
                {isPending ? t.connecting : connector.name}
              </button>
            ))}
        </div>

        {error && (
          <p className="mt-3 text-xs text-red-400/90">{t.error}</p>
        )}
      </motion.div>
    </div>,
    document.body
  );
}
