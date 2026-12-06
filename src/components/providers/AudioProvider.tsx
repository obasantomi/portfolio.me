"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { playUiSound } from "@/lib/uiSound";

const MUSIC_URL = "/audio/background-music.mp3";

const MUSIC_VOLUME = 0.55;
const ACTIONABLE_SELECTOR =
  'button, a[href], [role="button"], input[type="button"], input[type="submit"], select, [data-tap-sound]';

export type ThemeSound = "light" | "dark";

interface AudioContextValue {
  isMusicPlaying: boolean;
  toggleMusic: () => void;
  /** A light switch's click-clack for a theme change: a touch brighter into light, deeper into dark. */
  playThemeSound: (theme: ThemeSound) => void;
}

const AudioContext = createContext<AudioContextValue | undefined>(undefined);

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const musicRef = useRef<HTMLAudioElement | null>(null);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);

  // Sync state from the element's own events so the toggle never lies,
  // whatever started or stopped playback.
  useEffect(() => {
    const music = musicRef.current;
    if (!music) return;

    music.volume = MUSIC_VOLUME;
    const handlePlay = () => setIsMusicPlaying(true);
    const handlePause = () => setIsMusicPlaying(false);
    music.addEventListener("play", handlePlay);
    music.addEventListener("pause", handlePause);

    return () => {
      music.removeEventListener("play", handlePlay);
      music.removeEventListener("pause", handlePause);
    };
  }, []);

  // A dry click the moment any control is pressed, on pointer down so it lands
  // with the finger. Keyboard activation has no pointer down, so it plays on click.
  useEffect(() => {
    const pressSoundFor = (target: EventTarget | null) => {
      const actionable = (target as HTMLElement | null)?.closest?.<HTMLElement>(ACTIONABLE_SELECTOR);
      if (!actionable || actionable.hasAttribute("disabled")) return;
      // Controls with their own sound (the theme toggle) opt out.
      if (actionable.dataset.tapSound === "off") return;
      playUiSound("press");
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (event.button === 0) pressSoundFor(event.target);
    };
    const handleClick = (event: MouseEvent) => {
      if (event.detail === 0) pressSoundFor(event.target);
    };

    document.addEventListener("pointerdown", handlePointerDown, true);
    document.addEventListener("click", handleClick, true);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown, true);
      document.removeEventListener("click", handleClick, true);
    };
  }, []);

  const playThemeSound = useCallback((theme: ThemeSound) => {
    playUiSound(theme === "light" ? "switchOn" : "switchOff");
  }, []);

  const toggleMusic = useCallback(() => {
    const music = musicRef.current;
    if (!music) return;

    if (music.paused) {
      music.play().catch(() => setIsMusicPlaying(false));
    } else {
      music.pause();
    }
  }, []);

  return (
    <AudioContext.Provider value={{ isMusicPlaying, toggleMusic, playThemeSound }}>
      <audio ref={musicRef} src={MUSIC_URL} loop preload="none" />
      {children}
    </AudioContext.Provider>
  );
}

export function useAudio() {
  const context = useContext(AudioContext);
  if (context === undefined) {
    throw new Error("useAudio must be used within AudioProvider");
  }
  return context;
}
