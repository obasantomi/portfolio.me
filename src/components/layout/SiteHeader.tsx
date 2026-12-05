"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useRef, useState } from "react";
import { SoundToggle } from "@/components/controls/SoundToggle";
import { ThemeToggle } from "@/components/controls/ThemeToggle";
import { cx } from "@/components/ui/primitives";
import { navItems, profile } from "@/data/profile";
import { EASE_OUT, SPRING_MICRO } from "@/lib/motion";
import { playUiSound } from "@/lib/uiSound";
import { Monogram } from "./Monogram";
import { SiteMenu } from "./SiteMenu";
import { useActiveSection } from "./useActiveSection";

const observedSections = ["top", ...navItems.map((item) => item.id)];

// Ignore tiny scroll jitters so the dock doesn't flicker in and out.
const DIRECTION_THRESHOLD = 6;

/** A hairline between groups in the dock. */
function Divider({ className }: { className?: string }) {
  return <span aria-hidden className={cx("mx-1 h-4 w-px shrink-0 bg-line", className)} />;
}

/**
 * One compact floating dock in every state. Past the hero it gains a firmer
 * surface, hides on the way down and returns on the way up. Only colour,
 * shadow and transform change, never its size.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const activeId = useActiveSection(observedSections, isHome);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const { scrollY } = useScroll();
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useMotionValueEvent(scrollY, "change", (current) => {
    const previous = scrollY.getPrevious() ?? 0;
    const heroEnd = isHome ? window.innerHeight * 0.55 : 80;
    const pastHero = current > heroEnd;

    setIsScrolled(current > 8);
    if (!pastHero) {
      setIsHidden(false);
    } else if (current - previous > DIRECTION_THRESHOLD) {
      setIsHidden(true);
    } else if (previous - current > DIRECTION_THRESHOLD) {
      setIsHidden(false);
    }
  });

  // Close the menu after navigating.
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setIsMenuOpen(false);
  }

  const openMenu = () => {
    playUiSound("sheet");
    setIsMenuOpen(true);
  };

  const closeMenu = useCallback(() => {
    playUiSound("sheet");
    setIsMenuOpen(false);
    menuButtonRef.current?.focus({ preventScroll: true });
  }, []);

  const hrefFor = (id: string) => (isHome ? `#${id}` : `/#${id}`);

  return (
    <>
      <AnimatePresence>{isMenuOpen ? <SiteMenu onClose={closeMenu} /> : null}</AnimatePresence>

      <motion.header
        initial={false}
        animate={{ y: isHidden ? "-140%" : 0 }}
        transition={{ duration: isHidden ? 0.28 : 0.4, ease: EASE_OUT }}
        className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3 sm:pt-4"
      >
        <div
          className={cx(
            "pointer-events-auto flex h-12 w-full items-center gap-0.5 rounded-full border p-1.5 backdrop-blur-xl md:w-auto",
            "transition-[background-color,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.2,0,0,1)]",
            isScrolled ? "border-line bg-surface/80 shadow-card" : "border-line/70 bg-surface/45 shadow-none",
          )}
        >
          <Link href="/" aria-label={`${profile.name}, home`} className="shrink-0 rounded-full">
            <Monogram className="size-9" />
          </Link>

          <Divider className="hidden md:block" />

          <nav aria-label="Primary" className="hidden md:block">
            <ul className="flex items-center" onMouseLeave={() => setHoveredId(null)}>
              {navItems.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <li key={item.id} className="relative" onMouseEnter={() => setHoveredId(item.id)}>
                    {hoveredId === item.id && !isActive ? (
                      <motion.span
                        layoutId="nav-hover"
                        className="absolute inset-0 rounded-full bg-surface-2/60"
                        transition={SPRING_MICRO}
                      />
                    ) : null}
                    {isActive ? (
                      <motion.span
                        layoutId="nav-active"
                        className="absolute inset-0 rounded-full bg-surface-2"
                        transition={SPRING_MICRO}
                      />
                    ) : null}
                    <a
                      href={hrefFor(item.id)}
                      aria-current={isActive ? "true" : undefined}
                      className={cx(
                        "relative block rounded-full px-3 py-1.5 text-[13px] leading-5 transition-colors duration-150",
                        isActive ? "text-fg" : "text-muted hover:text-fg",
                      )}
                    >
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <Divider className="hidden md:block" />

          {/* On phones the controls sit at the far end; from md up the dock hugs its content. */}
          <div className="ml-auto flex items-center md:ml-0">
            <ThemeToggle />
            <SoundToggle />
          </div>

          <a
            href={profile.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-1 hidden h-9 shrink-0 items-center rounded-full bg-fg px-3.5 text-[13px] font-medium text-bg transition-opacity duration-150 hover:opacity-85 sm:inline-flex"
          >
            Résumé
          </a>

          <button
            ref={menuButtonRef}
            type="button"
            onClick={openMenu}
            aria-expanded={isMenuOpen}
            aria-controls="site-menu"
            aria-label="Open menu"
            className="group/menu ml-0.5 grid size-9 shrink-0 place-items-center rounded-full text-fg transition-colors duration-150 hover:bg-surface-2"
          >
            <span aria-hidden className="flex w-4 flex-col items-end gap-[4px]">
              <span className="h-[1.5px] w-full rounded-full bg-current" />
              <span className="h-[1.5px] w-2.5 origin-right rounded-full bg-current transition-transform duration-300 ease-[cubic-bezier(0.2,0,0,1)] group-hover/menu:scale-x-[1.6]" />
            </span>
          </button>
        </div>
      </motion.header>
    </>
  );
}
