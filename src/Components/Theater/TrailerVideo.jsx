import React, { useEffect, useRef, useState } from "react";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { SoundOffIcon, SoundOnIcon } from "../Icons/Icons";

export const VIDEO_QUERY =
  "(min-width: 768px) and (prefers-reduced-motion: no-preference)";

/**
 * A muted YouTube trailer stretched to cover its parent, like a backdrop.
 * Only on tablets and desktops; phones keep the still image underneath.
 * Mount it with key={videoKey} so each trailer starts fresh.
 */
export default function TrailerVideo({ videoKey, muted, onReady }) {
  const enabled = useMediaQuery(VIDEO_QUERY);
  const frameRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!visible) return;
    frameRef.current?.contentWindow?.postMessage(
      JSON.stringify({ event: "command", func: muted ? "mute" : "unMute", args: [] }),
      "*",
    );
  }, [muted, visible]);

  if (!enabled || !videoKey) return null;

  const params = new URLSearchParams({
    autoplay: "1",
    mute: "1",
    controls: "0",
    loop: "1",
    playlist: videoKey,
    playsinline: "1",
    rel: "0",
    iv_load_policy: "3",
    disablekb: "1",
    modestbranding: "1",
    enablejsapi: "1",
    origin: window.location.origin,
  });

  // The frame fades in 1.8 s after load, past the player's start-up overlay.
  // It covers the box at 16:9 and is scaled up to crop YouTube's edge UI.
  return (
    <div
      aria-hidden="true"
      style={{ containerType: "size" }}
      className={`pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-[1500ms] ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <iframe
        ref={frameRef}
        src={`https://www.youtube-nocookie.com/embed/${videoKey}?${params}`}
        title="Background trailer"
        tabIndex={-1}
        allow="autoplay; encrypted-media; picture-in-picture"
        referrerPolicy="strict-origin-when-cross-origin"
        onLoad={() =>
          setTimeout(() => {
            setVisible(true);
            onReady?.();
          }, 1800)
        }
        style={{ width: "max(100cqw, 177.78cqh)", height: "max(100cqh, 56.25cqw)" }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 scale-[1.25] border-0"
      />
    </div>
  );
}

export function SoundToggle({ muted, onToggle, className = "" }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={muted ? "Unmute trailer" : "Mute trailer"}
      aria-pressed={!muted}
      className={`fade-up grid size-11 place-items-center rounded-full bg-black/40 text-white ring-1 ring-white/30 backdrop-blur transition hover:bg-black/60 hover:ring-white/60 ${className}`}
    >
      {muted ? <SoundOffIcon className="size-5" /> : <SoundOnIcon className="size-5" />}
    </button>
  );
}
