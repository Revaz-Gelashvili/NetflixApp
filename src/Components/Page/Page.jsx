import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  CATEGORIES,
  getMovies,
  getTrending,
  searchMovies,
} from "../../DataBase/tmdb.api";
import { useToast } from "../../Context/contexts";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { uniqueById } from "../../utils/movie";
import { fillRows, useGridColumns } from "../../hooks/useGridColumns";
import Card from "../Card/Card.jsx";
import Hero from "../Hero/Hero.jsx";
import {
  AmbientBackground,
  EmptyState,
  MovieGrid,
  SkeletonGrid,
  Spinner,
} from "../UI/UI.jsx";
import { FilmIcon, SearchIcon } from "../Icons/Icons";

// The grid always shows whole rows, and at least this many while there is more to load.
const MIN_ROWS = 4;
const EMPTY_LIST = { key: null, items: [], page: 0, totalPages: 0, error: null };
const fetchPage = (query, category, page, signal) =>
  query
    ? searchMovies(query, page, signal)
    : getMovies(category, page, signal);

export default function Page() {
  const [params, setParams] = useSearchParams();
  const toast = useToast();
  const query = (params.get("q") ?? "").trim();
  const tabParam = params.get("tab");
  const category = CATEGORIES.some((c) => c.id === tabParam)
    ? tabParam
    : "popular";

  const [attempt, setAttempt] = useState(0);
  const key = `${query ? `q:${query}` : `c:${category}`}#${attempt}`;
  const [list, setList] = useState(EMPTY_LIST);
  const [loadingMore, setLoadingMore] = useState(false);
  const [failedKey, setFailedKey] = useState(null);
  const [trending, setTrending] = useState([]);
  const columns = useGridColumns();

  useDocumentTitle(query ? `“${query}”` : "");

  useEffect(() => {
    const controller = new AbortController();
    getTrending(controller.signal)
      .then((data) =>
        setTrending(
          data.results.filter((m) => m.backdrop_path).slice(0, 6),
        ),
      )
      .catch((error) => error.name !== "AbortError" && console.error(error));
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchPage(query, category, 1, controller.signal)
      .then((data) =>
        setList({
          key,
          items: uniqueById(data.results ?? []),
          page: data.page ?? 1,
          totalPages: Math.min(data.total_pages ?? 1, 500),
          error: null,
        }),
      )
      .catch((error) => {
        if (error.name === "AbortError") return;
        console.error(error);
        setList({ ...EMPTY_LIST, key, error });
      });
    return () => controller.abort();
  }, [key, query, category]);

  const loading = list.key !== key;
  const hasMore = !loading && !list.error && list.page < list.totalPages;
  const visibleItems = fillRows(list.items, columns, { hasMore });

  const loadMore = async () => {
    const requestKey = list.key;
    setLoadingMore(true);
    try {
      const data = await fetchPage(query, category, list.page + 1);
      setList((prev) =>
        prev.key !== requestKey
          ? prev
          : {
              ...prev,
              items: uniqueById([...prev.items, ...(data.results ?? [])]),
              page: data.page,
            },
      );
    } catch (error) {
      console.error(error);
      toast.show("Could not load more movies.", { type: "error" });
      setFailedKey(requestKey);
    } finally {
      setLoadingMore(false);
    }
  };

  // Top up to MIN_ROWS full rows: one TMDB page (20) is not enough for 7 columns,
  // and widening the window adds columns.
  const needsTopUp =
    hasMore &&
    !loadingMore &&
    failedKey !== list.key &&
    list.items.length < MIN_ROWS * columns;
  useEffect(() => {
    if (needsTopUp) loadMore();
    // loadMore is recreated each render; needsTopUp is the only trigger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [needsTopUp]);

  return (
    <div className="relative">
      <AmbientBackground />

      <div className="relative z-10">
        {!query && <Hero movies={trending} />}

        <section
          data-cinema="ui"
          className={`page-container relative pb-16 ${query ? "pt-32 md:pt-28" : "pt-4"}`}
        >
          {query ? (
            <div className="mb-6">
              <p className="text-sm text-neutral-400">Search results for</p>
              <h1 className="mt-1 text-2xl font-bold break-words text-white sm:text-3xl">
                “{query}”
              </h1>
            </div>
          ) : (
            <div
              role="tablist"
              aria-label="Categories"
              className="no-scrollbar -mx-4 mb-6 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0"
            >
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  aria-selected={c.id === category}
                  onClick={() =>
                    setParams(c.id === "popular" ? {} : { tab: c.id }, {
                      replace: true,
                      preventScrollReset: true,
                    })
                  }
                  className={`h-10 shrink-0 rounded-full px-5 text-sm font-semibold transition ${
                    c.id === category
                      ? "bg-white text-black"
                      : "bg-white/5 text-neutral-300 ring-1 ring-white/10 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          )}

          {loading ? (
            <SkeletonGrid rows={MIN_ROWS} />
          ) : list.error ? (
            <EmptyState
              icon={FilmIcon}
              title="Movies did not load"
              text="TMDB could not be reached. Check your connection and try again."
            >
              <button
                type="button"
                onClick={() => setAttempt((a) => a + 1)}
                className="mt-6 inline-flex h-11 items-center rounded-full bg-red-600 px-6 text-sm font-semibold text-white hover:bg-red-500"
              >
                Try again
              </button>
            </EmptyState>
          ) : list.items.length === 0 ? (
            <EmptyState
              icon={SearchIcon}
              title="Nothing found"
              text={`No movies match “${query}”. Check the spelling or try another title.`}
            />
          ) : (
            <>
              <MovieGrid>
                {visibleItems.map((movie, i) => (
                  <Card key={movie.id} movie={movie} eager={i < 6} />
                ))}
              </MovieGrid>

              {hasMore && (
                <div className="mt-10 flex justify-center">
                  <button
                    type="button"
                    onClick={loadMore}
                    disabled={loadingMore}
                    className="inline-flex h-12 min-w-44 items-center justify-center gap-2 rounded-full bg-white/10 px-8 text-sm font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/15 disabled:opacity-70"
                  >
                    {loadingMore ? <Spinner className="size-5" /> : "Load more"}
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
