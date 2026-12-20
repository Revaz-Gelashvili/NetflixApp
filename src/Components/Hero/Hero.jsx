import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { formatRating, getYear, imageUrl } from "../../utils/movie";
import LibraryButtons from "../Library/LibraryButtons";
import { InfoIcon, StarIcon } from "../Icons/Icons";

const ROTATE_MS = 8000;

export default function Hero({ movies }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  useEffect(() => {
    if (reducedMotion || paused || movies.length < 2) return;
    const timer = setInterval(
      () => setIndex((i) => (i + 1) % movies.length),
      ROTATE_MS,
    );
    return () => clearInterval(timer);
  }, [movies.length, reducedMotion, paused]);

  if (movies.length === 0) {
    return <div className="min-h-[max(68svh,30rem)] animate-pulse bg-white/3" />;
  }

  const active = movies[index % movies.length];
  const rating = formatRating(active.vote_average);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Trending this week"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="relative isolate flex min-h-[max(68svh,30rem)] items-end overflow-hidden pt-28"
    >
      {movies.map((movie, i) => (
        <picture
          key={movie.id}
          className={`absolute inset-0 -z-10 transition-opacity duration-1000 ${
            i === index ? "opacity-100" : "opacity-0"
          }`}
        >
          <source
            media="(max-width: 640px)"
            srcSet={imageUrl(movie.backdrop_path, "w780")}
          />
          <img
            src={imageUrl(movie.backdrop_path, "w1280")}
            alt=""
            loading={i === 0 ? "eager" : "lazy"}
            fetchPriority={i === 0 ? "high" : "auto"}
            className={`h-full w-full object-cover object-top ${
              i === index && !reducedMotion ? "hero-zoom" : ""
            }`}
          />
        </picture>
      ))}
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-black via-black/40 to-black/20" />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-black/80 via-black/30 to-transparent" />

      <div className="page-container w-full pb-4 sm:pb-8">
        <div key={active.id} className="fade-up max-w-2xl">
          <p className="mb-3 text-xs font-bold tracking-[0.3em] text-red-500 uppercase">
            Trending this week
          </p>
          <h1 className="text-4xl leading-[0.95] font-black tracking-tight text-balance text-white sm:text-6xl lg:text-7xl">
            {active.title}
          </h1>
          <div className="mt-4 flex items-center gap-3 text-sm font-medium text-neutral-300">
            {rating && (
              <span className="inline-flex items-center gap-1 text-amber-400">
                <StarIcon className="size-4" />
                {rating}
              </span>
            )}
            {getYear(active.release_date) && (
              <span>{getYear(active.release_date)}</span>
            )}
          </div>
          <p className="mt-4 line-clamp-3 max-w-xl text-sm leading-relaxed text-neutral-200 sm:text-base">
            {active.overview}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to={`/movie/${active.id}`}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-red-600 px-6 text-sm font-semibold text-white shadow-lg shadow-red-900/40 transition hover:bg-red-500 active:scale-[0.97]"
            >
              <InfoIcon className="size-5" />
              Details
            </Link>
            <LibraryButtons movie={active} compact />
          </div>
        </div>

        {movies.length > 1 && (
          <div className="mt-6 flex gap-2" role="tablist" aria-label="Slides">
            {movies.map((movie, i) => (
              <button
                key={movie.id}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={movie.title}
                onClick={() => setIndex(i)}
                className="group/dot py-2"
              >
                <span
                  className={`block h-1 rounded-full transition-all duration-500 ${
                    i === index
                      ? "w-8 bg-red-600"
                      : "w-4 bg-white/30 group-hover/dot:bg-white/60"
                  }`}
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
