import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { VIDEO_QUERY } from "./TrailerVideo";
import { CINEMA_EVENT } from "../../hooks/useCinemaIdle";

// After this long without input, the interface fades and the video comes forward.
export const IDLE_MS = 10_000;
const ACTIVITY = ["pointermove", "pointerdown", "keydown", "wheel", "scroll", "touchstart"];

// Do not fade while someone is typing, using a player or has a menu open.
function isBusy() {
  const el = document.activeElement;
  if (el) {
    const tag = el.tagName;
    if (tag === "TEXTAREA" || tag === "SELECT" || tag === "IFRAME" || el.isContentEditable)
      return true;
    if (tag === "INPUT" && el.type !== "range") return true;
  }
  return document.hidden || Boolean(document.querySelector('[aria-expanded="true"]'));
}

/**
 * "Cinema mode": sets data-idle on <html> after IDLE_MS without activity.
 * Styling lives in tailwind.css ([data-cinema] elements). Only where video
 * plays: tablets and desktops with motion allowed, not on the sign-in page.
 * It writes to the DOM directly so idling never re-renders the app.
 */
export default function CinemaMode() {
  const videoEnabled = useMediaQuery(VIDEO_QUERY);
  const { pathname } = useLocation();
  const active = videoEnabled && !pathname.startsWith("/signin");

  useEffect(() => {
    const root = document.documentElement;
    if (!active) return;

    let timer;
    const setIdle = (idle) => {
      if (idle === "idle" in root.dataset) return;
      if (idle) root.dataset.idle = "";
      else delete root.dataset.idle;
      window.dispatchEvent(new Event(CINEMA_EVENT));
    };
    const schedule = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (isBusy()) schedule();
        else setIdle(true);
      }, IDLE_MS);
    };
    const wake = () => {
      setIdle(false);
      schedule();
    };

    const options = { passive: true, capture: true };
    ACTIVITY.forEach((type) => window.addEventListener(type, wake, options));
    schedule();
    return () => {
      clearTimeout(timer);
      ACTIVITY.forEach((type) => window.removeEventListener(type, wake, options));
      setIdle(false);
    };
  }, [active]);

  return null;
}
