import { Reveal } from "@/components/reveal";
import { copy } from "@/lib/copy";
import type { LegalDoc } from "@/lib/legal";

/** Long-form article layout shared by /terms, /privacy, and /whitepaper. */
export function LegalArticle({
  doc,
  eyebrow = copy.legal.eyebrow,
}: {
  doc: LegalDoc;
  eyebrow?: string;
}) {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 pb-24 pt-28 md:pt-32">
      <Reveal>
        <p className="font-mono text-sm uppercase tracking-widest text-volt">
          {eyebrow}
        </p>
        <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-bone md:text-5xl">
          {doc.title}
        </h1>
        <p className="mt-3 font-mono text-sm text-bone/60">
          {copy.legal.updatedPrefix} {doc.updated}
        </p>
        <p className="mt-8 leading-relaxed text-bone/70">{doc.intro}</p>
      </Reveal>

      {doc.sections.map((section, index) => (
        <Reveal key={section.heading}>
          <section className="mt-10">
            <h2 className="font-display text-xl font-semibold text-bone">
              {index + 1}. {section.heading}
            </h2>
            {section.paragraphs.map((paragraph) => (
              <p
                key={paragraph.slice(0, 40)}
                className="mt-4 leading-relaxed text-bone/70"
              >
                {paragraph}
              </p>
            ))}
            {section.bullets && (
              <ul className="mt-4 space-y-2">
                {section.bullets.map((bullet) => (
                  <li
                    key={bullet}
                    className="flex gap-3 leading-relaxed text-bone/70"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2.5 size-1.5 shrink-0 rounded-full bg-volt"
                    />
                    {bullet}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </Reveal>
      ))}
    </main>
  );
}
