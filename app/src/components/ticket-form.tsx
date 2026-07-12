"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { copy } from "@/lib/copy";

function makeTicketId(): string {
  const buf = new Uint32Array(2);
  crypto.getRandomValues(buf);
  const raw = (buf[0].toString(36) + buf[1].toString(36)).toUpperCase();
  return `HS-${raw.replace(/[^A-Z0-9]/g, "").slice(0, 6).padEnd(6, "0")}`;
}

const inputClass =
  "w-full rounded-md border border-bone/15 bg-graphite px-3 py-2.5 text-bone placeholder:text-bone/30 focus-visible:outline-volt";
const labelClass =
  "mb-2 block font-mono text-xs uppercase tracking-widest text-bone/60";

/**
 * Simulated ticket submission. TODO(resend): replace the setTimeout with a
 * POST to a backend route that relays via Resend. The reply email is
 * user-volunteered, support-scoped PII — never join it to orders.
 */
export function TicketForm() {
  const { toast } = useToast();
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [ticketId, setTicketId] = useState("");
  const t = copy.ticket;

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status !== "idle") return;
    setStatus("sending");
    // Simulated relay latency until the Resend wiring lands.
    await new Promise((resolve) => setTimeout(resolve, 700));
    setTicketId(makeTicketId());
    setStatus("sent");
    toast(t.toast);
  };

  if (status === "sent") {
    return (
      <div className="rounded-lg border border-volt/30 bg-graphite p-8">
        <span className="flex size-10 items-center justify-center rounded-md bg-volt/15 text-volt">
          <Check className="size-5" strokeWidth={2.5} />
        </span>
        <h2 className="mt-5 font-display text-2xl font-semibold text-bone">
          {t.success.title}
        </h2>
        <p className="mt-2 text-bone/70">
          {t.success.body}{" "}
          <span className="font-mono font-medium text-volt">{ticketId}</span>
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setStatus("idle")}
            className="rounded-md border border-bone/15 px-4 py-2 text-sm text-bone/80 transition-colors hover:border-bone/30 hover:text-bone"
          >
            {t.success.again}
          </button>
          <Link
            href="/support"
            className="rounded-md bg-volt px-4 py-2 text-sm font-semibold text-ink transition-opacity hover:opacity-90"
          >
            {t.success.back}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <label htmlFor="ticket-email" className={labelClass}>
            {t.fields.email.label}
          </label>
          <input
            id="ticket-email"
            type="email"
            required
            autoComplete="email"
            placeholder={t.fields.email.placeholder}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="ticket-order" className={labelClass}>
            {t.fields.orderId.label}
          </label>
          <input
            id="ticket-order"
            type="text"
            placeholder={t.fields.orderId.placeholder}
            className={`${inputClass} font-mono`}
          />
        </div>
      </div>

      <div>
        <label htmlFor="ticket-topic" className={labelClass}>
          {t.fields.topic.label}
        </label>
        <select id="ticket-topic" className={inputClass} defaultValue={t.fields.topic.options[0]}>
          {t.fields.topic.options.map((option) => (
            <option key={option} value={option} className="bg-graphite">
              {option}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="ticket-message" className={labelClass}>
          {t.fields.message.label}
        </label>
        <textarea
          id="ticket-message"
          required
          rows={6}
          placeholder={t.fields.message.placeholder}
          className={`${inputClass} resize-y`}
        />
      </div>

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <button
          type="submit"
          disabled={status === "sending"}
          className="w-fit rounded-md bg-volt px-5 py-2.5 text-sm font-semibold text-ink transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {status === "sending" ? t.submitting : t.submit}
        </button>
        <p className="text-xs text-bone/60">{t.privacyNote}</p>
      </div>

      <p className="border-t border-bone/10 pt-4 text-sm text-bone/60">
        {t.mailtoAlt}{" "}
        <a
          href={`mailto:${copy.brand.email}`}
          className="font-mono text-bone/80 underline-offset-4 hover:text-bone hover:underline"
        >
          {copy.brand.email}
        </a>
      </p>
    </form>
  );
}
