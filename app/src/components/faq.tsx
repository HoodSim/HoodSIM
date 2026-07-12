"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { copy } from "@/lib/copy";
import { useReducedMotionPref } from "@/lib/use-reduced-motion";

/**
 * FAQ accordion: one question open at a time, animated height. Carries the
 * §2 independence answer.
 */
export function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const reducedMotion = useReducedMotionPref();
  const baseId = useId();

  return (
    <div className="divide-y divide-bone/10 border-y border-bone/10">
      {copy.faq.map((item, index) => {
        const isOpen = openIndex === index;
        const panelId = `${baseId}-panel-${index}`;
        return (
          <div key={item.q}>
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpenIndex(isOpen ? null : index)}
              className="flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left font-medium text-bone"
            >
              {item.q}
              <Plus
                aria-hidden="true"
                className={cn(
                  "size-4 shrink-0 text-volt transition-transform duration-200",
                  isOpen && "rotate-45"
                )}
              />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={panelId}
                  initial={reducedMotion ? false : { height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={
                    reducedMotion ? undefined : { height: 0, opacity: 0 }
                  }
                  transition={{
                    duration: reducedMotion ? 0 : 0.3,
                    ease: "easeOut",
                  }}
                  className="overflow-hidden"
                >
                  <p className="max-w-2xl pb-5 leading-relaxed text-bone/70">
                    {item.a}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
