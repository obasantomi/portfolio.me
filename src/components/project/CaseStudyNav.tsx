"use client";

import { motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { HiArrowLeft, HiArrowRight, HiChevronDown } from "react-icons/hi2";
import { usePageTransition } from "@/components/providers/PageTransition";
import { cx } from "@/components/ui/primitives";
import { SPRING_MICRO } from "@/lib/motion";
import { toRoman } from "@/lib/roman";

export type CaseStudyNavProject = { slug: string; title: string };

/** Quick and soft at the end, so the bar glides into place rather than landing. */
const EASE_GLIDE = "cubic-bezier(0.165,0.84,0.44,1)";
const EASE_GLIDE_ARRAY = [0.165, 0.84, 0.44, 1] as const;

/** Matches Tailwind's `md`: from here up the bar sits at the top, below it at the bottom. */
const DESKTOP_QUERY = "(min-width: 48rem)";
const subscribeDesktop = (onChange: () => void) => {
  const query = window.matchMedia(DESKTOP_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
const useIsDesktop = () =>
  useSyncExternalStore(subscribeDesktop, () => window.matchMedia(DESKTOP_QUERY).matches, () => true);

const slugFrom = (pathname: string) => /^\/work\/([^/]+)\/?$/.exec(pathname)?.[1] ?? null;

const PILL =
  "pointer-events-auto inline-flex h-9 items-center justify-center gap-2 rounded-full border border-line bg-surface/80 text-sm text-fg backdrop-blur-md md:h-11";

function StepLink({ project, direction }: { project: CaseStudyNavProject; direction: "previous" | "next" }) {
  const isPrevious = direction === "previous";
  const Arrow = isPrevious ? HiArrowLeft : HiArrowRight;
  return (
    <Link
      href={`/work/${project.slug}`}
      aria-label={`${isPrevious ? "Previous" : "Next"} case study: ${project.title}`}
      className={cx(PILL, "stroke-sweep relative size-9 shrink-0 md:size-11 xl:w-auto xl:min-w-[10.5rem] xl:px-5")}
    >
      <span aria-hidden className="stroke-sweep-line" />
      <Arrow aria-hidden className={cx("size-3.5", !isPrevious && "order-last")} />
      <span aria-hidden className="hidden xl:inline">
        {isPrevious ? "Previous" : "Next"}
      </span>
    </Link>
  );
}

/**
 * Case-study navigation pinned to the top of every case study: Previous, the
 * current project (which fills with reading progress and opens into a list
 * of every project), and Next. It lives outside the page, so it persists
 * between case studies: it slides up and away while a page leaves, takes the
 * new title while out of sight, and glides back in once the next one lands.
 * It also steps aside for the "Next case study" footer. On phones it sits
 * at the bottom, in easy reach of the thumb, and its list opens upward.
 */
export function CaseStudyNav({ projects }: { projects: CaseStudyNavProject[] }) {
  const pathname = usePathname();
  const { curtain, leavingFrom } = usePageTransition();
  const listId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [atFooter, setAtFooter] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const currentItemRef = useRef<HTMLAnchorElement>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const isDesktop = useIsDesktop();
  // Out of sight above the top edge, or below the bottom one on phones.
  const hiddenY = isDesktop ? "-180%" : "180%";

  const slug = slugFrom(pathname);
  const index = slug ? projects.findIndex((project) => project.slug === slug) : -1;
  const isCaseStudy = index !== -1;

  // Reading progress fills the pill behind the numeral, from the numeral's own width up to the full pill.
  const { scrollY, scrollYProgress } = useScroll();
  const progressClip = useTransform(
    scrollYProgress,
    (progress) => `inset(0 calc(${1 - Math.min(1, Math.max(0, progress))} * (100% - 3rem)) 0 0 round 999px)`,
  );

  const checkFooter = () => {
    const footer = document.getElementById("next-case-study");
    setAtFooter(footer ? footer.getBoundingClientRect().top < window.innerHeight - 40 : false);
  };
  useMotionValueEvent(scrollY, "change", checkFooter);

  // A new case study starts at the top; re-check once it has rendered, and close the list.
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setIsOpen(false);
    setAtFooter(false);
  }

  // While open: close on Escape or a press outside, and move focus to the current project.
  useEffect(() => {
    if (!isOpen) return;
    currentItemRef.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    const onPointer = (event: PointerEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [isOpen]);

  if (!isCaseStudy) return null;

  const count = projects.length;
  const current = projects[index];
  const previous = projects[(index - 1 + count) % count];
  const next = projects[(index + 1) % count];
  const isShown = curtain === "idle" && !leavingFrom && !atFooter;
  const highlighted = hovered ?? current.slug;

  return (
    <motion.nav
      aria-label="Case studies"
      initial={{ y: hiddenY }}
      animate={{ y: isShown ? "0%" : hiddenY }}
      transition={{ duration: isShown ? 0.75 : 0.5, ease: EASE_GLIDE_ARRAY, delay: isShown ? 0.25 : 0 }}
      inert={!isShown}
      className={cx(
        "pointer-events-none fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 flex items-end gap-2",
        // From md up it shares the header's row, centred between the corners.
        "md:inset-x-0 md:top-[22px] md:bottom-auto md:grid md:grid-cols-[1fr_auto_1fr] md:items-start md:gap-3",
      )}
    >
      <div className="flex md:justify-end">
        <StepLink project={previous} direction="previous" />
      </div>

      <div ref={wrapRef} className="relative h-9 min-w-0 flex-1 md:h-11 md:w-[17rem] md:flex-none min-[880px]:w-[22rem] lg:w-[24rem]">
        <div
          className={cx(
            // Anchored to the bottom on phones so the list grows upward, to the top from md up.
            "pointer-events-auto absolute inset-x-0 bottom-0 flex flex-col-reverse overflow-hidden rounded-[18px] border border-line backdrop-blur-md",
            "md:top-0 md:bottom-auto md:flex-col md:rounded-[22px]",
            "transition-[background-color,box-shadow] duration-300",
            isOpen ? "bg-surface shadow-card" : "bg-surface/80",
          )}
          style={{ transitionTimingFunction: EASE_GLIDE }}
        >
          <button
            type="button"
            onClick={() => setIsOpen((open) => !open)}
            aria-expanded={isOpen}
            aria-controls={listId}
            aria-label={`Case study ${index + 1} of ${count}: ${current.title}. ${isOpen ? "Close" : "Open"} the list of case studies`}
            className="relative flex h-[34px] w-full shrink-0 items-center gap-2 pr-3 text-sm md:h-[42px]"
          >
            <motion.span aria-hidden className="absolute inset-0 rounded-full bg-surface-2" style={{ clipPath: progressClip }} />
            <span aria-hidden className="relative w-12 shrink-0 text-center font-mono text-xs tracking-[0.04em] text-muted">
              {toRoman(index + 1)}
            </span>
            <span className="relative min-w-0 flex-1 truncate text-center font-medium">{current.title}</span>
            <HiChevronDown
              aria-hidden
              className={cx(
                "relative size-3.5 shrink-0 transition-transform duration-300",
                isOpen && "rotate-180",
              )}
              style={{ transitionTimingFunction: EASE_GLIDE }}
            />
          </button>

          {/* Opens away from the edge: the clip slides off the list, then each project rises a beat after the last. */}
          <div
            className="grid transition-[grid-template-rows] duration-300"
            style={{ gridTemplateRows: isOpen ? "1fr" : "0fr", transitionTimingFunction: EASE_GLIDE }}
          >
            <div className="min-h-0 overflow-hidden">
              <ul
                id={listId}
                inert={!isOpen}
                onMouseLeave={() => setHovered(null)}
                className="flex max-h-[calc(100svh-8rem)] flex-col overflow-y-auto border-b border-line px-2 py-3 md:border-t md:border-b-0"
                data-lenis-prevent
              >
                {projects.map((project, itemIndex) => {
                  const isCurrent = project.slug === current.slug;
                  const isHighlighted = project.slug === highlighted;
                  return (
                    <li
                      key={project.slug}
                      className={cx(
                        "relative transition-[opacity,translate] duration-500",
                        isOpen ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0",
                      )}
                      style={{
                        transitionTimingFunction: EASE_GLIDE,
                        transitionDelay: isOpen ? `${0.08 + itemIndex * 0.03}s` : "0s",
                      }}
                      onMouseEnter={() => setHovered(project.slug)}
                    >
                      {isHighlighted ? (
                        <motion.span
                          layoutId="case-study-nav-highlight"
                          aria-hidden
                          className="absolute inset-0 rounded-full bg-fg"
                          transition={SPRING_MICRO}
                        />
                      ) : null}
                      <Link
                        ref={isCurrent ? currentItemRef : undefined}
                        href={`/work/${project.slug}`}
                        onClick={() => setIsOpen(false)}
                        onFocus={() => setHovered(project.slug)}
                        aria-current={isCurrent ? "page" : undefined}
                        className={cx(
                          "relative flex items-start justify-center gap-1.5 rounded-full px-4 py-2 font-display text-xl leading-tight font-bold tracking-[-0.03em] transition-colors duration-200",
                          isHighlighted ? "text-bg" : "text-fg",
                        )}
                      >
                        {project.title}
                        <sup className={cx("mt-1 font-mono text-[10px] font-normal tracking-normal", isHighlighted ? "text-bg/70" : "text-muted")}>
                          {toRoman(itemIndex + 1)}
                        </sup>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="flex md:justify-start">
        <StepLink project={next} direction="next" />
      </div>
    </motion.nav>
  );
}
