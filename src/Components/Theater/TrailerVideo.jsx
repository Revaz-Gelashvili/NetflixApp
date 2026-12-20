import React, { useEffect, useRef, useState } from "react";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { SoundLowIcon, SoundOffIcon, SoundOnIcon } from "../Icons/Icons";

export const VIDEO_QUERY =
  "(min-width: 768px) and (prefers-reduced-motion: no-preference)";

/**
 * A muted YouTube trailer stretched to cover its parent, like a backdrop.
 * Only on tablets and desktops; phones keep the still image underneath.
 * Mount it with key={videoKey} so each trailer starts fresh.
 */
export default function TrailerVideo({ videoKey, muted, volume = 100, onReady }) {
  const enabled = useMediaQuery(VIDEO_QUERY);
  const frameRef = useRef(null);
  const [visible, setVisible] = useState(false);

  // YouTube IFrame API commands over postMessage (needs enablejsapi=1).
  useEffect(() => {
    if (!visible) return;
    const player = frameRef.current?.contentWindow;
    if (!player) return;
    const send = (func, args = []) =>
      player.postMessage(JSON.stringify({ event: "command", func, args }), "*");
    send("setVolume", [volume]);
    send(muted ? "mute" : "unMute");
  }, [muted, volume, visible]);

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

/** Mute button with a volume slider that opens on hover (always open on touch). */
export function SoundControl({ sound, className = "" }) {
  const { userMuted: muted, toggleMuted, changeVolume } = sound;
  const level = muted ? 0 : sound.volume;
  const Icon = muted ? SoundOffIcon : level < 50 ? SoundLowIcon : SoundOnIcon;

  return (
    <div
      className={`group/sound fade-up flex items-center rounded-full bg-black/45 ring-1 ring-white/30 backdrop-blur transition hover:bg-black/65 hover:ring-white/60 ${className}`}
    >
      <div className="flex h-11 w-28 items-center overflow-hidden pl-4 transition-[width,opacity] duration-300 can-hover:w-0 can-hover:pl-0 can-hover:opacity-0 can-hover:group-hover/sound:w-28 can-hover:group-hover/sound:pl-4 can-hover:group-hover/sound:opacity-100 can-hover:group-focus-within/sound:w-28 can-hover:group-focus-within/sound:pl-4 can-hover:group-focus-within/sound:opacity-100">
        <input
          type="range"
          min="0"
          max="100"
          step="1"
          value={level}
          onChange={(e) => changeVolume(Number(e.target.value))}
          aria-label="Trailer volume"
          aria-valuetext={muted ? "Muted" : `${level}%`}
          style={{ "--fill": `${level}%` }}
          className="volume-range w-full"
        />
      </div>
      <button
        type="button"
        onClick={toggleMuted}
        aria-label={muted ? "Unmute trailer" : "Mute trailer"}
        aria-pressed={!muted}
        className="grid size-11 shrink-0 place-items-center rounded-full text-white"
      >
        <Icon className="size-5" />
      </button>
    </div>
  );
}
