"use client";

import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { usePageTransition } from "@/components/providers/PageTransition";
import { HAND_OFF_CLEAR, HeroFrame, SplitTitle } from "./CaseStudyHero";

/** Past this share of the runway, the next case study takes over. */
const HAND_OFF_AT = 0.985;
const EASE_SOFT = [0.23, 1, 0.32, 1] as const;

/**
 * The end of a case study: the next one's title pinned in the middle of the
 * screen, with lines either side that fill as the reader keeps scrolling.
 * When they meet the edges, everything but the title clears away and the
 * next case study takes over without a cut: its hero opens with the title in
 * this exact spot.
 */
export function NextCaseStudy({ slug, title }: { slug: string; title: string }) {
  const ref = useRef<HTMLElement>(null);
  const router = useRouter();
  const { navigateTo } = usePageTransition();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [clearing, setClearing] = useState(false);
  const href = `/work/${slug}`;

  // Fetch the next case study ahead of time, so the hand-off never waits on the network.
  useEffect(() => {
    router.prefetch(href);
  }, [router, href]);

  // Armed only by scrolling through the runway, so landing at the bottom
  // (back/forward restoring the scroll position) never jumps ahead on its own.
  const armed = useRef(false);
  const handedOff = useRef(false);
  const timer = useRef<number | undefined>(undefined);
  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    if (progress > 0 && progress < 0.9) armed.current = true;
    if (armed.current && !handedOff.current && progress >= HAND_OFF_AT) {
      handedOff.current = true;
      setClearing(true);
      timer.current = window.setTimeout(() => navigateTo(href, { seamless: true }), HAND_OFF_CLEAR * 1000);
    }
  });
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const fade = {
    animate: clearing ? { opacity: 0, y: -6 } : { opacity: 1, y: 0 },
    transition: { duration: HAND_OFF_CLEAR, ease: EASE_SOFT },
  };

  return (
    <section ref={ref} id="next-case-study" aria-label="Next case study" className="relative h-[250svh]">
      <div className="sticky top-0">
        <HeroFrame
          as="p"
          progress={scrollYProgress}
          clearing={clearing}
          suptitle={
            <motion.p {...fade} className="font-mono text-xs tracking-[0.12em] text-muted uppercase">
              Next case study
            </motion.p>
          }
          title={
            <Link href={href}>
              {/* Split like the hero's title, so the letters sit identically at the hand-off. */}
              <SplitTitle text={title} play still />
            </Link>
          }
          subtitle={
            <motion.p {...fade} className="text-lg text-muted md:text-xl">
              Keep scrolling
            </motion.p>
          }
        />
      </div>
    </section>
  );
}
