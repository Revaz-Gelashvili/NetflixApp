import { useEffect, useState } from "react";
import { useCinemaIdle } from "./useCinemaIdle";

const STORAGE_KEY = "wishlist.trailerVolume";
const DEFAULT_VOLUME = 60;
// Cinema mode turns the sound up to this barely audible level, gradually.
const CINEMA_VOLUME = 10;
const CINEMA_RAMP_MS = 2000;

function readVolume() {
  try {
    const stored = Number(localStorage.getItem(STORAGE_KEY));
    return stored > 0 && stored <= 100 ? stored : DEFAULT_VOLUME;
  } catch {
    return DEFAULT_VOLUME;
  }
}

// Browsers allow sound without a fresh gesture only after the visitor has
// clicked, tapped or pressed a key on the page. Unmuting earlier can pause the
// video, so cinema mode keeps it muted then.
const canPlaySound = () => navigator.userActivation?.hasBeenActive === true;

/**
 * Sound state for background trailers. Starts muted (browsers block autoplay
 * with sound); the chosen volume is remembered between visits. In cinema mode
 * a muted trailer fades up to CINEMA_VOLUME and drops back on any input.
 */
export function useTrailerSound() {
  const [muted, setMuted] = useState(true);
  const [volume, setVolume] = useState(readVolume);
  const [cinemaLevel, setCinemaLevel] = useState(0);
  const idle = useCinemaIdle();
  const cinema = idle && muted && canPlaySound();

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, String(volume));
    } catch {
      // Storage can be unavailable (private mode); the volume just isn't kept.
    }
  }, [volume]);

  useEffect(() => {
    if (!cinema) return;
    const start = performance.now();
    const timer = setInterval(() => {
      const progress = Math.min(1, (performance.now() - start) / CINEMA_RAMP_MS);
      setCinemaLevel(Math.max(1, Math.round(progress * CINEMA_VOLUME)));
      if (progress === 1) clearInterval(timer);
    }, 100);
    return () => {
      clearInterval(timer);
      setCinemaLevel(0);
    };
  }, [cinema]);

  return {
    // What the player should do now (cinema mode can override the choice).
    muted: cinema ? cinemaLevel === 0 : muted,
    volume: cinema ? cinemaLevel || 1 : volume,
    // What the visitor chose.
    userMuted: muted,
    toggleMuted: () => setMuted((m) => !m),
    // Dragging to 0 mutes; any other value unmutes. 0 is never stored, so
    // unmuting afterwards restores the last audible level.
    changeVolume: (value) => {
      if (value <= 0) {
        setMuted(true);
        return;
      }
      setVolume(value);
      setMuted(false);
    },
  };
}
