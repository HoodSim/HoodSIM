import { type ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/** Graphite card with volt corner ticks — the tailark features-10 look. */
export function TickCard({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn("group relative rounded-none border-bone/10", className)}>
      {[
        "-left-px -top-px border-l-2 border-t-2",
        "-right-px -top-px border-r-2 border-t-2",
        "-bottom-px -left-px border-b-2 border-l-2",
        "-bottom-px -right-px border-b-2 border-r-2",
      ].map((pos) => (
        <span key={pos} className={cn("absolute block size-2 border-volt", pos)} />
      ))}
      {children}
    </Card>
  );
}
