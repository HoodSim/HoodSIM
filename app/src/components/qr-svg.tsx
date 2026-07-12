import { cn } from "@/lib/utils";

// Deterministic QR-ish fill (seeded LCG) so server and client render the same
// pattern — no hydration mismatch, no Math.random at render.
function qrCells(size: number, seed: number): boolean[] {
  const cells: boolean[] = [];
  let s = seed;
  for (let i = 0; i < size * size; i += 1) {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    cells.push((s >> 16) % 100 < 46);
  }
  return cells;
}

const SIZE = 21;

/** Finder square (the three corner eyes of a QR code). */
function isFinder(r: number, c: number): boolean {
  const inBox = (br: number, bc: number) =>
    r >= br && r < br + 7 && c >= bc && c < bc + 7;
  return inBox(0, 0) || inBox(0, SIZE - 7) || inBox(SIZE - 7, 0);
}

/**
 * Decorative on-brand QR (volt on ink). Not scannable — a stand-in until real
 * activation payloads exist (M4).
 */
export function QrSvg({
  seed = 0x1337,
  className,
  label = "eSIM QR code",
}: {
  seed?: number;
  className?: string;
  label?: string;
}) {
  const cell = 10;
  const pad = 14;
  const dim = SIZE * cell + pad * 2;
  const cells = qrCells(SIZE, seed);
  return (
    <svg
      viewBox={`0 0 ${dim} ${dim}`}
      className={cn("rounded-2xl", className)}
      role="img"
      aria-label={label}
    >
      <rect width={dim} height={dim} rx="14" fill="var(--color-volt)" />
      {cells.map((on, i) => {
        const r = Math.floor(i / SIZE);
        const c = i % SIZE;
        if (isFinder(r, c) || !on) return null;
        return (
          <rect
            key={i}
            x={pad + c * cell}
            y={pad + r * cell}
            width={cell - 1.5}
            height={cell - 1.5}
            fill="var(--color-ink)"
          />
        );
      })}
      {[
        [pad, pad],
        [pad + (SIZE - 7) * cell, pad],
        [pad, pad + (SIZE - 7) * cell],
      ].map(([x, y], i) => (
        <g key={i}>
          <rect x={x} y={y} width={cell * 7 - 1.5} height={cell * 7 - 1.5} rx="6" fill="var(--color-ink)" />
          <rect x={x + cell} y={y + cell} width={cell * 5 - 1.5} height={cell * 5 - 1.5} rx="4" fill="var(--color-volt)" />
          <rect x={x + cell * 2} y={y + cell * 2} width={cell * 3 - 1.5} height={cell * 3 - 1.5} rx="2" fill="var(--color-ink)" />
        </g>
      ))}
    </svg>
  );
}
