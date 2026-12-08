"use client";

import { AnimatePresence } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useRef, useState } from "react";
import { SoundToggle } from "@/components/controls/SoundToggle";
import { ThemeToggle } from "@/components/controls/ThemeToggle";
import { profile } from "@/data/profile";
import { LogoMark } from "./LogoMark";
import { SiteMenu } from "./SiteMenu";

const CORNER_BUTTON =
  "size-9 rounded-full border border-line bg-surface text-fg shadow-[0_6px_20px_-8px_rgb(0_0_0/0.3)] transition-[transform,background-color] duration-200 ease-[cubic-bezier(0.2,0,0,1)] hover:-translate-y-px hover:bg-surface-2 active:scale-95 sm:size-11";

/** Two short lines; the lower one stretches to full width on hover. */
function MenuIcon() {
  return (
    <span aria-hidden className="flex w-[18px] flex-col items-end gap-[5px]">
      <span className="h-[1.5px] w-full rounded-full bg-current" />
      <span className="h-[1.5px] w-full origin-right scale-x-[0.6] rounded-full bg-current transition-transform duration-300 ease-[cubic-bezier(0.2,0,0,1)] group-hover/menu:scale-x-100" />
    </span>
  );
}

/**
 * A sheet with a folded corner. On hover it tilts and the short bottom line
 * runs to full width, echoing the menu icon.
 */
function ResumeIcon() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 16 18"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-[17px] w-[15px] overflow-visible transition-transform duration-300 ease-[cubic-bezier(0.2,0,0,1)] group-hover/resume:-rotate-6"
    >
      <path d="M9.75 1.75h-6a2 2 0 0 0-2 2v10.5a2 2 0 0 0 2 2h8.5a2 2 0 0 0 2-2v-8.5Z" />
      <path d="M9.75 1.75v2.5a1.5 1.5 0 0 0 1.5 1.5h3" />
      <path d="M5 9.75h6" />
      <path
        d="M5 12.75h6"
        className="origin-left scale-x-[0.55] transition-transform duration-300 ease-[cubic-bezier(0.2,0,0,1)] [transform-box:fill-box] group-hover/resume:scale-x-100"
      />
    </svg>
  );
}

/**
 * The logo tile and a separate round menu button, pinned top-left on every
 * page and at every scroll position, with the résumé, music and theme in
 * the opposite corner. Everything else lives in the full-screen menu.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // Close the menu after navigating.
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setIsMenuOpen(false);
  }

  const closeMenu = useCallback(() => {
    setIsMenuOpen(false);
    menuButtonRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <>
      <AnimatePresence>{isMenuOpen ? <SiteMenu onClose={closeMenu} /> : null}</AnimatePresence>

      <header
        className="pointer-events-none fixed top-4 left-4 z-50 flex items-center gap-2.5 sm:top-5 sm:left-6 sm:gap-3"
      >
        <Link
          href="/"
          aria-label={`${profile.name}, home`}
          className="logo-hover pointer-events-auto rounded-[10px] shadow-[0_6px_20px_-8px_rgb(0_0_0/0.35)] transition-transform duration-200 ease-[cubic-bezier(0.2,0,0,1)] hover:-translate-y-px active:scale-95 sm:rounded-xl"
        >
          <LogoMark />
        </Link>

        <button
          ref={menuButtonRef}
          type="button"
          onClick={() => setIsMenuOpen(true)}
          aria-expanded={isMenuOpen}
          aria-controls="site-menu"
          aria-label="Open menu"
          className="group/menu pointer-events-auto grid size-9 place-items-center rounded-full border border-line bg-surface text-fg shadow-[0_6px_20px_-8px_rgb(0_0_0/0.3)] transition-[transform,background-color] duration-200 ease-[cubic-bezier(0.2,0,0,1)] hover:-translate-y-px hover:bg-surface-2 active:scale-95 sm:size-11"
        >
          <MenuIcon />
        </button>
      </header>

      {/* Résumé, music and theme answer the logo from the opposite corner. */}
      <div className="fixed top-4 right-4 z-50 flex items-center gap-2.5 sm:top-5 sm:right-6 sm:gap-3">
        <a
          href={profile.resumeUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open résumé (PDF, new tab)"
          title="Résumé"
          className={`group/resume grid place-items-center ${CORNER_BUTTON}`}
        >
          <ResumeIcon />
        </a>
        <SoundToggle className={CORNER_BUTTON} />
        <ThemeToggle className={CORNER_BUTTON} />
      </div>
    </>
  );
}
