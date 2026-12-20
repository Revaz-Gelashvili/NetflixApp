import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { getMovieVideos, pickTrailer } from "../../DataBase/tmdb.api";
import { formatRating, getYear, imageUrl } from "../../utils/movie";
import LibraryButtons from "../Library/LibraryButtons";
import TrailerVideo, { SoundControl, VIDEO_QUERY } from "../Theater/TrailerVideo";
import { useTrailerSound } from "../../hooks/useTrailerSound";
import { InfoIcon, StarIcon } from "../Icons/Icons";

// Slides last longer where a trailer plays behind them.
const ROTATE_MS = { still: 8000, trailer: 24000 };

export default function Hero({ movies }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const sound = useTrailerSound();
  const [trailers, setTrailers] = useState({});
  const [readyKey, setReadyKey] = useState(null);
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const videoEnabled = useMediaQuery(VIDEO_QUERY);

  const active = movies.length ? movies[index % movies.length] : null;
  const activeId = active?.id;
  const trailerKey = active ? trailers[active.id] : undefined;

  // Look up the active slide's trailer once; phones never need it.
  useEffect(() => {
    if (!videoEnabled || !activeId || trailers[activeId] !== undefined) return;
    const controller = new AbortController();
    getMovieVideos(activeId, controller.signal)
      .then((data) =>
        setTrailers((t) => ({ ...t, [activeId]: pickTrailer(data)?.key ?? null })),
      )
      .catch((error) => {
        if (error.name !== "AbortError")
          setTrailers((t) => ({ ...t, [activeId]: null }));
      });
    return () => controller.abort();
  }, [videoEnabled, activeId, trailers]);

  useEffect(() => {
    // Keep the current slide while the user listens to it.
    if (reducedMotion || paused || !sound.userMuted || movies.length < 2) return;
    const timer = setInterval(
      () => setIndex((i) => (i + 1) % movies.length),
      videoEnabled ? ROTATE_MS.trailer : ROTATE_MS.still,
    );
    return () => clearInterval(timer);
  }, [movies.length, reducedMotion, paused, sound.userMuted, videoEnabled]);

  if (!active) {
    return <div className="min-h-[max(72svh,30rem)] animate-pulse bg-white/3" />;
  }

  const rating = formatRating(active.vote_average);
  const videoReady = Boolean(trailerKey) && readyKey === trailerKey;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Trending this week"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative isolate flex min-h-[max(72svh,30rem)] items-end pt-28"
    >
      {/* "Screen light": a blurred copy of the picture spills onto the page. */}
      <img
        aria-hidden="true"
        src={imageUrl(active.backdrop_path, "w300")}
        alt=""
        className="pointer-events-none absolute inset-x-0 top-1/3 -z-20 h-full w-full object-cover opacity-35 blur-[90px] saturate-150 transition-opacity duration-1000"
      />

      <div className="fade-bottom absolute inset-0 -z-10 overflow-hidden">
        {movies.map((movie, i) => (
          <picture
            key={movie.id}
            className={`absolute inset-0 transition-opacity duration-1000 ${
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
        {trailerKey && (
          <TrailerVideo
            key={trailerKey}
            videoKey={trailerKey}
            muted={sound.muted}
            volume={sound.volume}
            onReady={() => setReadyKey(trailerKey)}
          />
        )}
        <div data-cinema="dim" className="absolute inset-0 bg-linear-to-r from-black/85 via-black/35 to-transparent" />
        <div data-cinema="dim" className="absolute inset-0 bg-linear-to-t from-black/70 via-transparent to-black/40" />
      </div>

      <div data-cinema="ui" className="page-container w-full pb-4 sm:pb-8">
        <div className="flex items-end justify-between gap-6">
          <div key={active.id} className="fade-up max-w-2xl">
            <p className="mb-3 text-xs font-bold tracking-[0.3em] text-red-500 uppercase">
              Trending this week
            </p>
            <h1 className="text-4xl leading-[0.95] font-black tracking-tight text-balance text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.6)] sm:text-6xl lg:text-7xl">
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

          {videoReady && (
            <SoundControl
              sound={sound}
              className="mb-1 shrink-0"
            />
          )}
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
