"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  ChevronRight,
  Loader2,
  Search,
  Smartphone,
} from "lucide-react";
import { useConnection, useConnectionEffect } from "wagmi";
import { QrSvg } from "@/components/qr-svg";
import { ConnectModal } from "@/components/wallet/connect-modal";
import { cn } from "@/lib/utils";
import { copy } from "@/lib/copy";
import { useMounted, useReducedMotionPref } from "@/lib/use-reduced-motion";

type StorePlan = (typeof copy.storePlans)[number];
type OrderStage = -1 | 0 | 1 | 2 | 3; // -1 = none; indexes into timeline

const TOKENS = [
  { symbol: "ETH", usd: 3400 },
  { symbol: "USDC", usd: 1 },
  { symbol: "USDT", usd: 1 },
  { symbol: "WBTC", usd: 97000 },
  { symbol: "DEGEN", usd: 0.012 },
] as const;

const QUOTE_SECONDS = 300; // §3: quotes lock for 5 minutes

function formatClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function tokenAmount(priceUsd: number, tokenUsd: number): string {
  const amount = priceUsd / tokenUsd;
  if (amount >= 100) return amount.toFixed(2);
  if (amount >= 1) return amount.toFixed(4);
  return amount.toFixed(6);
}

export function Dashboard() {
  const t = copy.appPage;
  const reducedMotion = useReducedMotionPref();
  const mounted = useMounted();
  const { status } = useConnection();

  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<StorePlan | null>(null);
  const [deviceOk, setDeviceOk] = useState(false);
  const [token, setToken] = useState<(typeof TOKENS)[number]>(TOKENS[0]);
  const [quoteLeft, setQuoteLeft] = useState<number | null>(null);
  const [stage, setStage] = useState<OrderStage>(-1);
  const timersRef = useRef<number[]>([]);

  const plans = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q
      ? copy.storePlans.filter((p) => p.region.toLowerCase().includes(q))
      : copy.storePlans;
  }, [query]);

  const paying = stage >= 0 && stage < 3;
  const delivered = stage === 3;

  // Quote countdown (paused once the order starts).
  useEffect(() => {
    if (quoteLeft === null || quoteLeft <= 0 || stage >= 0) return;
    const id = window.setTimeout(() => setQuoteLeft((s) => (s === null ? null : s - 1)), 1000);
    return () => window.clearTimeout(id);
  }, [quoteLeft, stage]);

  // Clear any pending order-stage timers on unmount.
  useEffect(() => {
    const timers = timersRef.current;
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, []);

  const reset = () => {
    setSelected(null);
    setDeviceOk(false);
    setQuoteLeft(null);
    setStage(-1);
  };

  const choosePlan = (plan: StorePlan) => {
    if (paying) return;
    setSelected(plan);
    setQuoteLeft(null);
    setStage(-1);
  };

  const lockQuote = () => setQuoteLeft(QUOTE_SECONDS);

  // Real wallet gate (the site header owns connect/disconnect UI).
  const locked = !mounted || status !== "connected";
  const showConnect = mounted && status === "disconnected";

  // If the wallet disconnects mid-flow, clear the in-progress order.
  useConnectionEffect({ onDisconnect: () => reset() });

  // TODO(M3): real flow = 0x swap route + payOrder() on HoodSIMPayments.
  // Preview: walk the state machine CREATED → PAID → FULFILLING → DELIVERED.
  const pay = () => {
    setStage(0);
    [1, 2, 3].forEach((s, i) => {
      timersRef.current.push(window.setTimeout(() => setStage(s as OrderStage), 900 * (i + 1)));
    });
  };

  const quoteExpired = quoteLeft !== null && quoteLeft <= 0;
  const canPay = !!selected && deviceOk && quoteLeft !== null && !quoteExpired && stage < 0;

  return (
    <div>
      {/* top bar: preview badge + wallet */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <span className="inline-flex items-center gap-2 rounded-full border border-volt/40 bg-volt/10 px-3 py-1 font-mono text-xs uppercase tracking-widest text-volt">
          <span className="size-1.5 rounded-full bg-volt" aria-hidden="true" />
          {t.previewBadge}
        </span>
      </div>

      {/* Store grid: inert until a wallet connects — the fixed ConnectModal
          overlay blurs the whole viewport (header included) and locks
          scroll. */}
      <div className="mt-10">
        <div
          inert={locked || undefined}
          className={cn(
            "grid gap-8 lg:grid-cols-5",
            locked && "pointer-events-none select-none"
          )}
        >
            {/* left: plan catalog */}
            <div className="lg:col-span-3">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-mono text-sm uppercase tracking-widest text-bone/60">
                  {t.steps.plan}
                </h2>
                <label className="relative block w-52">
                  <Search
                    className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-bone/40"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t.search}
                    aria-label={t.search}
                    className="w-full rounded-md border border-bone/15 bg-graphite py-2 pl-9 pr-3 text-sm text-bone placeholder:text-bone/30 focus-visible:outline-volt"
                  />
                </label>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {plans.map((plan, index) => {
                  const isSelected = selected?.slug === plan.slug;
                  return (
                    <motion.button
                      key={plan.slug}
                      type="button"
                      onClick={() => choosePlan(plan)}
                      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: reducedMotion ? 0 : Math.min(index * 0.03, 0.3) }}
                      aria-pressed={isSelected}
                      className={cn(
                        "group rounded-lg border bg-graphite p-4 text-left transition-colors",
                        isSelected
                          ? "border-volt/60"
                          : "border-bone/10 hover:border-bone/25",
                        paying && !isSelected && "opacity-50"
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-display text-lg font-semibold text-bone">
                          {plan.region}
                        </p>
                        <span
                          aria-hidden="true"
                          className={cn(
                            "mt-1 flex size-4 items-center justify-center rounded-full border transition-colors",
                            isSelected ? "border-volt bg-volt text-ink" : "border-bone/25"
                          )}
                        >
                          {isSelected && <Check className="size-3" strokeWidth={3} />}
                        </span>
                      </div>
                      <p className="mt-1 font-mono text-sm text-bone/60">
                        {plan.data} · {plan.days} days
                      </p>
                      <p className="mt-3 font-mono text-sm text-bone">
                        ${plan.priceUsd.toFixed(2)}{" "}
                        <span className="text-xs text-bone/60">· {t.perMonth}</span>
                      </p>
                    </motion.button>
                  );
                })}
                {plans.length === 0 && (
                  <p className="col-span-full py-8 text-center text-sm text-bone/60">
                    — no matches —
                  </p>
                )}
              </div>
            </div>

            {/* right: checkout rail */}
            <div className="lg:col-span-2">
              <div className="sticky top-24 rounded-lg border border-bone/10 bg-graphite p-6">
                <AnimatePresence mode="wait">
                  {delivered ? (
                    <motion.div
                      key="delivered"
                      initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.45, ease: "easeOut" }}
                    >
                      <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-volt">
                        <span className="size-1.5 rounded-full bg-volt" aria-hidden="true" />
                        {copy.appPage.timeline[3]}
                      </p>
                      <h3 className="mt-3 font-display text-2xl font-bold text-bone">
                        {t.delivered.title}
                      </h3>
                      {/* the delivered QR: the one loud volt moment */}
                      <div className="mt-5 rounded-2xl border-2 border-volt p-2">
                        <QrSvg seed={0xbeef} className="w-full" label="Demo eSIM QR code" />
                      </div>
                      <p className="mt-3 text-center font-mono text-xs text-bone/60">
                        {t.delivered.demoNote}
                      </p>
                      <div className="mt-5 grid gap-2">
                        <button
                          type="button"
                          disabled
                          title={t.delivered.atLaunch}
                          className="flex items-center justify-center gap-2 rounded-md border border-bone/15 px-4 py-2.5 text-sm text-bone/50"
                        >
                          <Smartphone className="size-4" aria-hidden="true" />
                          {t.delivered.ios} · {t.delivered.atLaunch}
                        </button>
                        <button
                          type="button"
                          disabled
                          title={t.delivered.atLaunch}
                          className="flex items-center justify-center gap-2 rounded-md border border-bone/15 px-4 py-2.5 text-sm text-bone/50"
                        >
                          <Smartphone className="size-4" aria-hidden="true" />
                          {t.delivered.android} · {t.delivered.atLaunch}
                        </button>
                      </div>
                      <div className="mt-4 border-t border-bone/10 pt-4">
                        <p className="font-mono text-xs text-bone/60">{t.delivered.manualLabel}</p>
                        <p className="mt-2 flex items-center gap-2 font-mono text-xs text-bone/60">
                          SM-DP+:
                          <span aria-hidden="true" className="inline-block h-3 w-28 rounded-sm bg-black shadow-[inset_0_0_0_1px_rgba(232,230,225,0.15)]" />
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={reset}
                        className="mt-6 w-full rounded-md bg-volt px-4 py-2.5 text-sm font-semibold text-ink transition-opacity hover:opacity-90"
                      >
                        {t.delivered.newOrder}
                      </button>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="checkout"
                      initial={false}
                      animate={{ opacity: 1 }}
                      exit={reducedMotion ? undefined : { opacity: 0 }}
                    >
                      {/* 02 device check */}
                      <h2 className="font-mono text-sm uppercase tracking-widest text-bone/60">
                        {t.steps.device}
                      </h2>
                      <div className="mt-3 rounded-md border border-bone/10 bg-ink p-4">
                        <p className="font-medium text-bone">{t.device.title}</p>
                        <p className="mt-1 text-sm text-bone/60">{t.device.body}</p>
                        <label className="mt-3 flex cursor-pointer items-start gap-3 text-sm text-bone/90">
                          <input
                            type="checkbox"
                            checked={deviceOk}
                            onChange={(e) => setDeviceOk(e.target.checked)}
                            disabled={paying}
                            className="mt-0.5 size-4 accent-[var(--color-volt)]"
                          />
                          {t.device.confirm}
                        </label>
                        <p className="mt-2 font-mono text-xs text-bone/60">{t.device.warning}</p>
                      </div>

                      {/* 03 pay */}
                      <h2 className="mt-6 font-mono text-sm uppercase tracking-widest text-bone/60">
                        {t.steps.pay}
                      </h2>
                      <div className="mt-3 rounded-md border border-bone/10 bg-ink p-4">
                        {selected ? (
                          <div className="flex items-baseline justify-between">
                            <p className="font-display text-lg font-semibold text-bone">
                              {selected.region}
                            </p>
                            <p className="font-mono text-sm text-bone/60">
                              {selected.data} · {selected.days}d
                            </p>
                          </div>
                        ) : (
                          <p className="text-sm text-bone/60">{t.steps.plan} ↑</p>
                        )}

                        {selected && (
                          <>
                            <p className="mt-2 font-mono text-xs text-bone/60">{t.payWith}</p>
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {TOKENS.map((tk) => (
                                <button
                                  key={tk.symbol}
                                  type="button"
                                  onClick={() => setToken(tk)}
                                  disabled={paying}
                                  aria-pressed={token.symbol === tk.symbol}
                                  className={cn(
                                    "rounded-full border px-3 py-1 font-mono text-xs transition-colors",
                                    token.symbol === tk.symbol
                                      ? "border-volt/60 bg-volt/10 text-volt"
                                      : "border-bone/15 text-bone/70 hover:border-bone/30"
                                  )}
                                >
                                  {tk.symbol}
                                </button>
                              ))}
                            </div>

                            <div className="mt-4 flex items-baseline justify-between border-t border-bone/10 pt-3">
                              <span className="font-mono text-sm text-bone/60">
                                ${selected.priceUsd.toFixed(2)}
                              </span>
                              <span className="font-mono text-sm text-bone">
                                ≈ {tokenAmount(selected.priceUsd, token.usd)} {token.symbol}
                              </span>
                            </div>

                            {quoteLeft === null ? (
                              <button
                                type="button"
                                onClick={lockQuote}
                                className="mt-4 flex w-full items-center justify-center gap-2 rounded-md border border-volt/50 bg-volt/10 px-4 py-2.5 font-mono text-sm text-volt transition-colors hover:bg-volt/15"
                              >
                                {t.quote.lock}
                                <ChevronRight className="size-4" aria-hidden="true" />
                              </button>
                            ) : quoteExpired ? (
                              <button
                                type="button"
                                onClick={lockQuote}
                                className="mt-4 w-full rounded-md border border-bone/20 px-4 py-2.5 font-mono text-sm text-bone/70 hover:border-bone/40"
                              >
                                {t.quote.expired}
                              </button>
                            ) : (
                              <p className="mt-4 flex items-center justify-between rounded-md border border-volt/30 bg-volt/5 px-3 py-2 font-mono text-sm">
                                <span className="text-bone/70">{t.quote.locked}</span>
                                <span className="tabular-nums text-volt">{formatClock(quoteLeft)}</span>
                              </p>
                            )}
                            <p className="mt-2 font-mono text-xs text-bone/60">{t.quote.note}</p>
                          </>
                        )}
                      </div>

                      {/* order timeline while paying */}
                      {stage >= 0 && (
                        <ol className="mt-5 space-y-2" aria-label="Order status">
                          {copy.appPage.timeline.map((label, i) => {
                            const done = stage >= i;
                            const active = stage === i && i < 3;
                            return (
                              <motion.li
                                key={label}
                                initial={reducedMotion ? false : { opacity: 0, x: -8 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.25, delay: reducedMotion ? 0 : i * 0.05 }}
                                className="flex items-center gap-3 font-mono text-sm"
                              >
                                <span
                                  aria-hidden="true"
                                  className={cn(
                                    "flex size-5 items-center justify-center rounded-full border",
                                    done
                                      ? "border-volt bg-volt text-ink"
                                      : "border-bone/20 text-transparent"
                                  )}
                                >
                                  {active ? (
                                    <Loader2 className="size-3 animate-spin text-ink" />
                                  ) : (
                                    <Check className="size-3" strokeWidth={3} />
                                  )}
                                </span>
                                <span className={done ? "text-bone" : "text-bone/40"}>{label}</span>
                              </motion.li>
                            );
                          })}
                        </ol>
                      )}

                      <button
                        type="button"
                        onClick={pay}
                        disabled={!canPay}
                        className="mt-5 w-full rounded-md bg-volt px-4 py-3 text-sm font-semibold text-ink transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {stage >= 0 ? `${copy.appPage.timeline[Math.min(stage, 2)]}…` : t.payCta}
                      </button>
                      <p className="mt-2 text-center font-mono text-xs text-bone/60">
                        {t.payPreviewNote}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
        </div>
        {showConnect && <ConnectModal />}
      </div>
    </div>
  );
}
