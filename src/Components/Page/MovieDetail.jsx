import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { getMovieDetails, pickTrailer } from "../../DataBase/tmdb.api";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import {
  formatMoney,
  formatRating,
  formatRuntime,
  getYear,
  imageUrl,
} from "../../utils/movie";
import Card from "../Card/Card";
import LibraryButtons from "../Library/LibraryButtons";
import { AmbientBackground, EmptyState, MovieGrid, PageLoader } from "../UI/UI";
import TrailerVideo, { SoundControl } from "../Theater/TrailerVideo";
import { useTrailerSound } from "../../hooks/useTrailerSound";
import { fillRows, useGridColumns } from "../../hooks/useGridColumns";
import {
  ArrowLeftIcon,
  FilmIcon,
  PlayIcon,
  StarIcon,
} from "../Icons/Icons";

function SectionTitle({ children }) {
  return (
    <h2 className="mb-4 flex items-center gap-3 text-sm font-black tracking-[0.25em] text-white uppercase">
      <span className="h-0.5 w-6 bg-red-600" />
      {children}
    </h2>
  );
}

export default function MovieDetail() {
  const { movieId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [state, setState] = useState({ id: null, movie: null, error: null });
  const sound = useTrailerSound();
  const [readyKey, setReadyKey] = useState(null);
  const columns = useGridColumns();

  useEffect(() => {
    const controller = new AbortController();
    getMovieDetails(movieId, controller.signal)
      .then((movie) => setState({ id: movieId, movie, error: null }))
      .catch((error) => {
        if (error.name !== "AbortError")
          setState({ id: movieId, movie: null, error });
      });
    return () => controller.abort();
  }, [movieId]);

  const loading = state.id !== movieId;
  const movie = loading ? null : state.movie;
  useDocumentTitle(movie?.title ?? "");

  if (loading) return <PageLoader />;

  if (!movie) {
    return (
      <div className="pt-24">
        <EmptyState
          icon={FilmIcon}
          title={
            state.error?.status === 404 ? "Movie not found" : "Could not load the movie"
          }
          text={
            state.error?.status === 404
              ? "This title does not exist on TMDB or was removed."
              : "Check your connection and try again."
          }
          action={{ to: "/", label: "Back to home" }}
        />
      </div>
    );
  }

  const trailer = pickTrailer(movie.videos);
  const rating = formatRating(movie.vote_average);
  const year = getYear(movie.release_date);
  const director = movie.credits?.crew?.find((c) => c.job === "Director");
  const cast = (movie.credits?.cast ?? []).slice(0, 16);
  const recommendations = fillRows(movie.recommendations?.results ?? [], columns, {
    maxRows: columns > 3 ? 2 : 3,
  });
  const poster = imageUrl(movie.poster_path, "w500");
  const backdrop = imageUrl(movie.backdrop_path, "w1280");

  const facts = [
    { label: "Status", value: movie.status },
    { label: "Release", value: movie.release_date || "—" },
    { label: "Language", value: movie.original_language?.toUpperCase() },
    { label: "Director", value: director?.name },
    { label: "Budget", value: formatMoney(movie.budget) },
    { label: "Revenue", value: formatMoney(movie.revenue) },
  ].filter((f) => f.value);

  return (
    <article className="relative overflow-x-clip">
      <AmbientBackground />

      {/* Screen light: a blurred copy of the backdrop tints the page below it. */}
      {backdrop && (
        <img
          aria-hidden="true"
          src={imageUrl(movie.backdrop_path, "w300")}
          alt=""
          className="pointer-events-none absolute inset-x-0 top-[40svh] z-0 h-[80svh] w-full object-cover opacity-30 blur-[100px] saturate-150"
        />
      )}

      {/* Backdrop: still image, muted trailer on top, fading into the room. */}
      <div aria-hidden="true" className="fade-bottom absolute inset-x-0 top-0 z-0 h-[90svh] max-h-240 overflow-hidden">
        {backdrop && (
          <img src={backdrop} alt="" className="h-full w-full object-cover object-top" />
        )}
        {trailer && (
          <TrailerVideo
            key={trailer.key}
            videoKey={trailer.key}
            muted={sound.muted}
            volume={sound.volume}
            onReady={() => setReadyKey(trailer.key)}
          />
        )}
        <div data-cinema="dim" className="absolute inset-0 bg-linear-to-r from-black/90 via-black/55 to-black/10" />
        <div data-cinema="dim" className="absolute inset-0 bg-linear-to-t from-black/80 via-black/30 to-black/40" />
      </div>

      {trailer && readyKey === trailer.key && (
        <div
          data-cinema="ui"
          className="absolute top-20 right-4 z-20 sm:top-24 sm:right-6 lg:right-10"
        >
          <SoundControl sound={sound} />
        </div>
      )}

      <div data-cinema="ui" className="page-container relative z-10 pt-20 pb-16 sm:pt-24">
        {/* location.key "default" = first page of the visit: go home, not off-site. */}
        <button
          type="button"
          onClick={() => (location.key !== "default" ? navigate(-1) : navigate("/"))}
          className="mb-6 inline-flex items-center gap-1 rounded-full py-1.5 pr-3 text-sm text-neutral-300 transition hover:text-white"
        >
          <ArrowLeftIcon className="size-4" />
          Back
        </button>

        <div className="grid gap-8 md:grid-cols-[minmax(0,16rem)_1fr] md:gap-10 lg:grid-cols-[20rem_1fr] lg:gap-14">
          <div className="mx-auto w-48 shrink-0 sm:w-60 md:mx-0 md:w-full">
            <div className="overflow-hidden rounded-2xl bg-neutral-900 shadow-2xl shadow-black/70 ring-1 ring-white/10 md:sticky md:top-24">
              {poster ? (
                <img src={poster} alt={`${movie.title} poster`} className="aspect-2/3 w-full object-cover" />
              ) : (
                <div className="grid aspect-2/3 place-items-center text-neutral-600">
                  <FilmIcon className="size-14" />
                </div>
              )}
            </div>
          </div>

          <div className="min-w-0">
            <h1 className="text-center text-4xl leading-none font-black tracking-tight text-balance break-words text-white sm:text-5xl md:text-left lg:text-6xl">
              {movie.title}
            </h1>
            {movie.tagline && (
              <p className="mt-3 text-center text-lg text-neutral-400 italic md:text-left">
                {movie.tagline}
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm font-medium text-neutral-300 md:justify-start">
              {rating && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/10 px-3 py-1 font-bold text-amber-400 ring-1 ring-amber-400/30">
                  <StarIcon className="size-4" />
                  {rating}
                  <span className="font-normal text-amber-400/70">
                    ({movie.vote_count?.toLocaleString("en-US")})
                  </span>
                </span>
              )}
              {year && <span>{year}</span>}
              {movie.runtime > 0 && <span>{formatRuntime(movie.runtime)}</span>}
            </div>

            {movie.genres?.length > 0 && (
              <ul className="mt-4 flex flex-wrap justify-center gap-2 md:justify-start">
                {movie.genres.map((g) => (
                  <li
                    key={g.id}
                    className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-neutral-200"
                  >
                    {g.name}
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-6 flex flex-wrap justify-center gap-3 md:justify-start">
              {trailer && (
                <a
                  href="#trailer"
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-red-600 px-6 text-sm font-semibold text-white shadow-lg shadow-red-900/40 transition hover:bg-red-500 active:scale-[0.97]"
                >
                  <PlayIcon className="size-4" />
                  Trailer
                </a>
              )}
              <LibraryButtons
                movie={{
                  id: movie.id,
                  title: movie.title,
                  poster_path: movie.poster_path,
                  backdrop_path: movie.backdrop_path,
                  release_date: movie.release_date,
                  vote_average: movie.vote_average,
                }}
              />
            </div>

            {movie.overview && (
              <section className="mt-10">
                <SectionTitle>Overview</SectionTitle>
                <p className="max-w-3xl text-base leading-relaxed text-neutral-300 sm:text-lg">
                  {movie.overview}
                </p>
              </section>
            )}

            <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-6 border-y border-white/10 py-6 sm:grid-cols-3">
              {facts.map((f) => (
                <div key={f.label} className="min-w-0">
                  <dt className="mb-1 text-[11px] font-bold tracking-widest text-neutral-500 uppercase">
                    {f.label}
                  </dt>
                  <dd className="truncate text-sm font-semibold text-white">{f.value}</dd>
                </div>
              ))}
            </dl>

            {cast.length > 0 && (
              <section className="mt-10">
                <SectionTitle>Top cast</SectionTitle>
                <ul className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:px-0">
                  {cast.map((person) => (
                    <li key={person.credit_id} className="w-24 shrink-0 snap-start sm:w-28">
                      <div className="aspect-2/3 overflow-hidden rounded-xl bg-neutral-900 ring-1 ring-white/10">
                        {person.profile_path ? (
                          <img
                            src={imageUrl(person.profile_path, "w185")}
                            alt=""
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="grid h-full place-items-center text-2xl font-bold text-neutral-700">
                            {person.name?.[0]}
                          </div>
                        )}
                      </div>
                      <p className="mt-2 line-clamp-2 text-sm leading-tight font-semibold text-white">
                        {person.name}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-xs text-neutral-500">
                        {person.character}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {trailer && (
              <section id="trailer" className="mt-10 scroll-mt-24">
                <SectionTitle>{trailer.type === "Teaser" ? "Teaser" : "Official trailer"}</SectionTitle>
                <div className="aspect-video overflow-hidden rounded-2xl bg-neutral-900 shadow-2xl ring-1 ring-white/10">
                  <iframe
                    className="h-full w-full"
                    src={`https://www.youtube-nocookie.com/embed/${trailer.key}?rel=0`}
                    title={`${movie.title} — ${trailer.name}`}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                </div>
              </section>
            )}
          </div>
        </div>

        {recommendations.length > 0 && (
          <section className="mt-16">
            <SectionTitle>You might also like</SectionTitle>
            <MovieGrid>
              {recommendations.map((m) => (
                <Card key={m.id} movie={m} />
              ))}
            </MovieGrid>
          </section>
        )}

      </div>
    </article>
  );
}
