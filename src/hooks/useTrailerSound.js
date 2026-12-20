import { useEffect, useState } from "react";

const STORAGE_KEY = "wishlist.trailerVolume";
const DEFAULT_VOLUME = 60;

function readVolume() {
  try {
    const stored = Number(localStorage.getItem(STORAGE_KEY));
    return stored > 0 && stored <= 100 ? stored : DEFAULT_VOLUME;
  } catch {
    return DEFAULT_VOLUME;
  }
}

/**
 * Sound state for background trailers. Always starts muted (browsers block
 * autoplay with sound); the chosen volume is remembered between visits.
 */
export function useTrailerSound() {
  const [muted, setMuted] = useState(true);
  const [volume, setVolume] = useState(readVolume);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, String(volume));
    } catch {
      // Storage can be unavailable (private mode); the volume just isn't kept.
    }
  }, [volume]);

  return {
    muted,
    volume,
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
