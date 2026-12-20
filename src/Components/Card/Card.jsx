import React from "react";
import { Link } from "react-router-dom";
import { useMovieActions } from "../../hooks/useMovieActions";
import {
  formatRating,
  getYear,
  imageUrl,
  toLibraryMovie,
} from "../../utils/movie";
import { CheckIcon, FilmIcon, HeartIcon, StarIcon } from "../Icons/Icons";

const iconButton =
  "grid size-9 place-items-center rounded-full bg-black/65 ring-1 ring-white/15 transition hover:bg-black/85 hover:scale-110 active:scale-95 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-red-500";

export default function Card({ movie, subtitle, eager = false }) {
  const m = toLibraryMovie(movie);
  const { inWishlist, watched, toggleWishlist, toggleWatched, busy } =
    useMovieActions(m);

  const poster = imageUrl(m.poster, "w342");
  const year = getYear(m.release_date);
  const rating = formatRating(m.vote_average);

  return (
    <article className="group relative">
      <Link
        to={`/movie/${m.id}`}
        aria-label={year ? `${m.title} (${year})` : m.title}
        className="relative block aspect-2/3 overflow-hidden rounded-xl bg-neutral-900 shadow-lg shadow-black/40 ring-1 ring-white/10 transition duration-300 hover:ring-white/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
      >
        {poster ? (
          <img
            src={poster}
            alt=""
            loading={eager ? "eager" : "lazy"}
            decoding="async"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center text-neutral-500">
            <FilmIcon className="size-10" />
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black via-black/10 to-transparent" />

        <div className="absolute inset-x-0 bottom-0 p-2.5 sm:p-3">
          <h3 className="line-clamp-2 text-sm leading-snug font-semibold text-white sm:text-[15px]">
            {m.title}
          </h3>
          <div className="mt-1 flex items-center justify-between gap-2 text-xs text-neutral-300">
            <span className="truncate">{subtitle ?? year}</span>
            {rating && (
              <span
                title="TMDB user score"
                className="inline-flex shrink-0 items-center gap-1 font-semibold text-amber-400"
              >
                <StarIcon className="size-3" />
                {rating}
              </span>
            )}
          </div>
        </div>
      </Link>

      <div className="absolute top-2 right-2 flex flex-col gap-2">
        <button
          type="button"
          onClick={toggleWishlist}
          disabled={busy}
          aria-pressed={inWishlist}
          aria-label={
            inWishlist
              ? `Remove ${m.title} from wishlist`
              : `Add ${m.title} to wishlist`
          }
          className={`${iconButton} ${inWishlist ? "text-red-500" : "text-white"}`}
        >
          <HeartIcon filled={inWishlist} className="size-4.5" />
        </button>
        <button
          type="button"
          onClick={toggleWatched}
          disabled={busy}
          aria-pressed={watched}
          aria-label={
            watched
              ? `Remove ${m.title} from watched`
              : `Mark ${m.title} as watched`
          }
          className={`${iconButton} ${
            watched
              ? "bg-emerald-600/90 text-white ring-emerald-400/40 hover:bg-emerald-600"
              : "text-white can-hover:opacity-0 can-hover:group-hover:opacity-100 can-hover:focus-visible:opacity-100"
          }`}
        >
          <CheckIcon className="size-4" />
        </button>
      </div>
    </article>
  );
}
