"use client";
import React from "react";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  MotionValue,
} from "motion/react";
import { cn } from "@/lib/utils";
import { copy } from "@/lib/copy";
import { useReducedMotionPref } from "@/lib/use-reduced-motion";
import { CopyContractButton } from "@/components/copy-contract-button";

type Product = {
  title: string;
  link: string;
  thumbnail: string;
};

export const HeroParallax = ({ products }: { products: Product[] }) => {
  const firstRow = products.slice(0, 5);
  const secondRow = products.slice(5, 10);
  const thirdRow = products.slice(10, 15);
  const ref = React.useRef(null);
  const prefersReducedMotion = useReducedMotionPref();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const springConfig = { stiffness: 300, damping: 30 };

  const translateX = useSpring(
    useTransform(scrollYProgress, [0, 1], [0, 1000]),
    springConfig
  );
  const translateXReverse = useSpring(
    useTransform(scrollYProgress, [0, 1], [0, -1000]),
    springConfig
  );
  const rotateX = useSpring(
    useTransform(scrollYProgress, [0, 0.2], [15, 0]),
    springConfig
  );
  const opacity = useSpring(
    useTransform(scrollYProgress, [0, 0.2], [0.2, 1]),
    springConfig
  );
  const rotateZ = useSpring(
    useTransform(scrollYProgress, [0, 0.2], [20, 0]),
    springConfig
  );
  const translateY = useSpring(
    useTransform(scrollYProgress, [0, 0.2], [-700, 500]),
    springConfig
  );
  return (
    <div
      ref={ref}
      className={cn(
        "relative flex flex-col self-auto overflow-hidden py-20 antialiased md:py-40",
        // The 300vh scroll stage only exists for the scroll-linked animation;
        // under prefers-reduced-motion the grid renders statically (§9 floor).
        !prefersReducedMotion &&
          "h-[300vh] [perspective:1000px] [transform-style:preserve-3d]"
      )}
    >
      <Header />
      <motion.div
        style={
          prefersReducedMotion
            ? undefined
            : { rotateX, rotateZ, translateY, opacity }
        }
      >
        {/* gap-* (not space-x-*): space-x-reverse leaves the last DOM child
            marginless in reversed rows, collapsing one pair of cards. */}
        <motion.div className="mb-10 flex flex-row-reverse gap-8 md:mb-20 md:gap-20">
          {firstRow.map((product) => (
            <ProductCard
              product={product}
              translate={translateX}
              key={product.title}
            />
          ))}
        </motion.div>
        <motion.div className="mb-10 flex flex-row gap-8 md:mb-20 md:gap-20">
          {secondRow.map((product) => (
            <ProductCard
              product={product}
              translate={translateXReverse}
              key={product.title}
            />
          ))}
        </motion.div>
        <motion.div className="flex flex-row-reverse gap-8 md:gap-20">
          {thirdRow.map((product) => (
            <ProductCard
              product={product}
              translate={translateX}
              key={product.title}
            />
          ))}
        </motion.div>
      </motion.div>
    </div>
  );
};

const Header = () => {
  const prefersReducedMotion = useReducedMotionPref();
  // Staggered fade-up on first load; skipped under reduced motion.
  const entrance = (delay: number) =>
    prefersReducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 24 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.6, delay, ease: "easeOut" as const },
        };

  return (
    // z-20 keeps the copy above the card rows (which start translated up over
    // this area at scroll 0), but the container itself is pointer-transparent
    // so the cards behind it keep their hover UI — only the actual text/CA
    // elements re-enable pointer events.
    <div className="pointer-events-none relative left-0 top-0 z-20 mx-auto w-full max-w-7xl px-4 py-20 md:py-40">
      <motion.h1
        {...entrance(0)}
        aria-label={copy.hero.h1}
        className="pointer-events-auto w-fit font-display text-4xl font-bold tracking-tight text-bone md:text-7xl"
      >
        <span aria-hidden="true">
          {copy.hero.h1Parts.pre}
          <span className="redact">{copy.hero.h1Parts.redacted}</span>
          {copy.hero.h1Parts.post}
        </span>
      </motion.h1>
      <motion.p
        {...entrance(0.12)}
        className="pointer-events-auto mt-6 max-w-2xl text-base text-bone/70 md:text-xl"
      >
        {copy.hero.sub}
      </motion.p>
      <motion.p
        {...entrance(0.22)}
        className="pointer-events-auto mt-8 w-fit font-mono text-sm text-bone/60 md:text-base"
      >
        {copy.hero.steps}
      </motion.p>
      <motion.div {...entrance(0.3)} className="pointer-events-auto mt-6 w-fit">
        <CopyContractButton />
      </motion.div>
    </div>
  );
};

const ProductCard = ({
  product,
  translate,
}: {
  product: Product;
  translate: MotionValue<number>;
}) => {
  const prefersReducedMotion = useReducedMotionPref();
  // TODO(M2): real /plans/[region] links. "#" placeholders render as plain
  // divs — a real <a href="#"> would jump-scroll the 300vh stage to the top.
  const isPlaceholder = product.link === "#";

  const media = (
    /* eslint-disable-next-line @next/next/no-img-element -- local SVG plan cards; next/image refuses SVG without dangerouslyAllowSVG */
    <img
      src={product.thumbnail}
      height="480"
      width="600"
      className="absolute inset-0 h-full w-full rounded-md border border-bone/5 object-cover object-left-top"
      alt={product.title}
    />
  );

  return (
    <motion.div
      style={prefersReducedMotion ? undefined : { x: translate }}
      whileHover={prefersReducedMotion ? undefined : { y: -20 }}
      className="group/product relative h-64 w-80 shrink-0 md:h-96 md:w-[30rem]"
    >
      {isPlaceholder ? (
        <div className="block">{media}</div>
      ) : (
        <a href={product.link} className="block group-hover/product:shadow-2xl">
          {media}
        </a>
      )}
      <div className="pointer-events-none absolute inset-0 h-full w-full rounded-md bg-ink opacity-0 group-hover/product:opacity-80"></div>
      <h2
        aria-hidden="true"
        className="pointer-events-none absolute bottom-4 left-4 font-mono text-bone opacity-0 group-hover/product:opacity-100"
      >
        {product.title}
      </h2>
    </motion.div>
  );
};
