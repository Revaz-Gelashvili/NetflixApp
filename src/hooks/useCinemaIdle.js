import { useSyncExternalStore } from "react";

export const CINEMA_EVENT = "cinema-idle-change";

const subscribe = (onChange) => {
  window.addEventListener(CINEMA_EVENT, onChange);
  return () => window.removeEventListener(CINEMA_EVENT, onChange);
};

/** True while cinema mode is on (CinemaMode sets data-idle on <html>). */
export function useCinemaIdle() {
  return useSyncExternalStore(
    subscribe,
    () => "idle" in document.documentElement.dataset,
    () => false,
  );
}
