import React from "react";
import { useMovieActions } from "../../hooks/useMovieActions";
import { CheckIcon, HeartIcon } from "../Icons/Icons";

const base =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition active:scale-[0.97] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500";

/** Pill buttons for the hero and the movie page. */
export default function LibraryButtons({ movie, compact = false }) {
  const { inWishlist, watched, toggleWishlist, toggleWatched, busy } =
    useMovieActions(movie);

  return (
    <>
      <button
        type="button"
        onClick={toggleWishlist}
        disabled={busy}
        aria-pressed={inWishlist}
        className={`${base} ${
          inWishlist
            ? "bg-white/10 text-white ring-1 ring-red-500/60 hover:bg-white/15"
            : "bg-white/10 text-white ring-1 ring-white/20 backdrop-blur hover:bg-white/20"
        }`}
      >
        <HeartIcon
          filled={inWishlist}
          className={`size-5 ${inWishlist ? "text-red-500" : ""}`}
        />
        {compact ? "Wishlist" : inWishlist ? "In wishlist" : "Add to wishlist"}
      </button>
      {!compact && (
        <button
          type="button"
          onClick={toggleWatched}
          disabled={busy}
          aria-pressed={watched}
          className={`${base} ${
            watched
              ? "bg-emerald-600/20 text-emerald-300 ring-1 ring-emerald-500/50 hover:bg-emerald-600/30"
              : "bg-white/10 text-white ring-1 ring-white/20 backdrop-blur hover:bg-white/20"
          }`}
        >
          <CheckIcon className="size-5" />
          {watched ? "Watched" : "Mark watched"}
        </button>
      )}
    </>
  );
}
