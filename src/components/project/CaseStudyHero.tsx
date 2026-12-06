"use client";

import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { usePageTransition } from "@/components/providers/PageTransition";
import { cx } from "@/components/ui/primitives";
import { EASE_CURTAIN } from "@/lib/motion";

/** Letters lift into place almost together: a soft rise, not a sequence. */
const EASE_LETTER = [0.23, 1, 0.32, 1] as const;
const LETTER_STAGGER = 0.01;

/** The site's display face, as on the other page headings, kept to a sleek size. */
const TITLE_CLASS =
  "font-display text-[clamp(2.5rem,5.5vw,4.75rem)] leading-[1] tracking-[-0.03em] text-balance";

/** How long the footer's surroundings take to clear before the hand-off. */
export const HAND_OFF_CLEAR = 0.45;

/**
 * A title split into letters so they can rise one by one. Words stay
 * unbroken, and the plain text is kept for assistive tech.
 */
export function SplitTitle({ text, play, still }: { text: string; play: boolean; still: boolean }) {
  let letterIndex = 0;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {text.split(" ").map((word, wordIndex) => (
          <span key={`${word}-${wordIndex}`}>
            {wordIndex > 0 ? " " : null}
            <span className="inline-block whitespace-nowrap">
              {[...word].map((letter) => {
                const index = letterIndex++;
                return (
                  <motion.span
                    key={index}
                    className="inline-block"
                    style={{ transformOrigin: "0% 30%" }}
                    initial={still ? false : { opacity: 0, y: "0.5em", rotateX: 20 }}
                    animate={play || still ? { opacity: 1, y: 0, rotateX: 0 } : undefined}
                    transition={{ duration: 1.2, ease: EASE_LETTER, delay: index * LETTER_STAGGER }}
                  >
                    {letter}
                  </motion.span>
                );
              })}
            </span>
          </span>
        ))}
      </span>
    </>
  );
}

/**
 * The full-screen frame shared by a case study's hero and the "keep
 * scrolling" footer that leads into the next one. Both place the title in
 * exactly the same spot, so the hand-off between them is seamless.
 */
export function HeroFrame({
  suptitle,
  title,
  subtitle,
  progress,
  clearing = false,
  as: Title = "h1",
}: {
  suptitle: React.ReactNode;
  title: React.ReactNode;
  subtitle: React.ReactNode;
  /** Fills the lines either side of the title (footer only). */
  progress?: MotionValue<number>;
  /** Fades the lines out ahead of the hand-off, leaving only the title. */
  clearing?: boolean;
  as?: "h1" | "p";
}) {
  const lineFade = {
    animate: { opacity: clearing ? 0 : 1 },
    transition: { duration: HAND_OFF_CLEAR, ease: EASE_LETTER },
  };
  const line = "hidden h-px w-full max-w-[17.5rem] bg-line md:block";
  return (
    <div className="grid h-svh min-h-[32rem] grid-rows-[minmax(0,1fr)_auto_minmax(0,1fr)] px-5 text-center sm:px-8 lg:px-12">
      <div className="self-end">{suptitle}</div>
      <div className="my-[7svh] grid grid-cols-[1fr_auto_1fr] items-center gap-x-[clamp(1.5rem,5vw,6rem)]">
        <motion.span {...lineFade} aria-hidden className={cx(line, "relative ml-auto", !progress && "invisible")}>
          {progress ? (
            <motion.span className="absolute inset-0 origin-right bg-fg" style={{ scaleX: progress }} />
          ) : null}
        </motion.span>
        {/* Always the middle column, so it stays centred when the lines are hidden on small screens. */}
        <Title className={cx(TITLE_CLASS, "col-start-2")}>{title}</Title>
        <motion.span {...lineFade} aria-hidden className={cx(line, "relative", !progress && "invisible")}>
          {progress ? (
            <motion.span className="absolute inset-0 origin-left bg-fg" style={{ scaleX: progress }} />
          ) : null}
        </motion.span>
      </div>
      <div className="self-start">{subtitle}</div>
    </div>
  );
}

const fadeIn = (delay: number) => ({
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.9, ease: EASE_LETTER, delay },
});

/**
 * A case study's entrance: the number, then the title letter by letter,
 * then the tagline. After a seamless hand-off from the previous case study
 * the title is already in place, so only the words around it change.
 */
export function CaseStudyHero({ title, numeral, tagline }: { title: string; numeral: string; tagline: string }) {
  const { arrival, curtain } = usePageTransition();
  // Captured on mount: the arrival style resets as soon as the page has landed.
  const [still] = useState(() => arrival === "seamless");
  // On a first visit, wait for the entrance curtain to start lifting.
  const play = curtain !== "covered";

  return (
    <section aria-label={`${title} case study`}>
      <HeroFrame
        suptitle={
          <motion.p {...fadeIn(still ? 0.1 : 0.05)} className="font-mono text-xs tracking-[0.12em] text-muted uppercase">
            Case study {numeral}
          </motion.p>
        }
        title={<SplitTitle text={title} play={play} still={still} />}
        subtitle={
          <motion.p
            // After a hand-off the title is already here, so the tagline need not wait for it.
            {...fadeIn(still ? 0.25 : 0.35)}
            className="mx-auto max-w-xl text-lg leading-snug text-pretty text-muted md:text-xl"
          >
            {tagline}
          </motion.p>
        }
      />
    </section>
  );
}

/**
 * Cover media under the hero. It opens from a narrow, low crop as the page
 * arrives, then keeps widening and easing to full size as the reader scrolls.
 */
export function CoverReveal({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { curtain } = usePageTransition();
  const opened = useMotionValue(reduceMotion ? 1 : 0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.2"] });

  const ready = curtain !== "covered";
  useEffect(() => {
    if (reduceMotion || !ready) return;
    const controls = animate(opened, 1, { duration: 1.3, ease: EASE_CURTAIN, delay: 0.35 });
    return () => controls.stop();
  }, [opened, ready, reduceMotion]);

  const clipPath = useTransform(() => {
    const open = opened.get();
    const scrolled = reduceMotion ? 1 : scrollYProgress.get();
    const side = 16 * (1 - open) + 20 * (1 - scrolled);
    return `inset(${(1 - open) * 12}svh ${side}% 0% ${side}% round 16px)`;
  });
  const scale = useTransform(scrollYProgress, [0, 1], reduceMotion ? [1, 1] : [0.92, 1]);

  return (
    <motion.div ref={ref} style={{ clipPath }} className={cx("relative", className)}>
      <motion.div style={{ scale, transformOrigin: "50% 0%" }}>{children}</motion.div>
    </motion.div>
  );
}
