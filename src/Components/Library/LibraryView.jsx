import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import { useAuth, useLibrary } from "../../Context/contexts";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { formatDate, toMillis } from "../../utils/movie";
import Card from "../Card/Card";
import {
  AmbientBackground,
  EmptyState,
  MovieGrid,
  SkeletonGrid,
} from "../UI/UI";
import { ChevronDownIcon, SearchIcon } from "../Icons/Icons";

const SORTS = {
  recent: { label: "Recently added", compare: (a, b) => b.time - a.time || b.index - a.index },
  rating: { label: "Highest rated", compare: (a, b) => b.movie.vote_average - a.movie.vote_average },
  title: { label: "Title A–Z", compare: (a, b) => a.movie.title.localeCompare(b.movie.title) },
  release: {
    label: "Newest releases",
    compare: (a, b) => (b.movie.release_date || "").localeCompare(a.movie.release_date || ""),
  },
};

/** Shared page for the wishlist and the watched list. */
export default function LibraryView({ kind, title, timeField, icon, empty }) {
  const { user, initializing } = useAuth();
  const library = useLibrary();
  const location = useLocation();
  const [sort, setSort] = useState("recent");
  const [filter, setFilter] = useState("");
  useDocumentTitle(title);

  const items = library[kind];
  const needle = filter.trim().toLowerCase();
  const visible = items
    .map((movie, index) => ({ movie, index, time: toMillis(movie[timeField]) }))
    .filter(({ movie }) => !needle || movie.title?.toLowerCase().includes(needle))
    .sort(SORTS[sort].compare);

  let content;
  if (initializing || library.loading) {
    content = <SkeletonGrid rows={2} />;
  } else if (!user) {
    content = (
      <EmptyState
        icon={icon}
        title={`Sign in to see your ${title.toLowerCase()}`}
        text="Your lists sync across all your devices."
        action={{ to: "/signin", label: "Sign in", state: { from: location } }}
      />
    );
  } else if (library.error) {
    content = (
      <EmptyState
        icon={icon}
        title="Could not load your list"
        text="Check your connection and reload the page."
      />
    );
  } else if (items.length === 0) {
    content = <EmptyState icon={icon} {...empty} />;
  } else if (visible.length === 0) {
    content = (
      <EmptyState icon={SearchIcon} title="No matches" text={`Nothing in this list matches “${filter}”.`} />
    );
  } else {
    content = (
      <MovieGrid>
        {visible.map(({ movie }, i) => (
          <Card
            key={movie.id}
            movie={movie}
            eager={i < 6}
            subtitle={
              timeField === "watchedAt" && movie.watchedAt
                ? formatDate(movie.watchedAt)
                : undefined
            }
          />
        ))}
      </MovieGrid>
    );
  }

  return (
    <div className="relative min-h-[80svh]">
      <AmbientBackground />
      <section data-cinema="ui" className="page-container relative z-10 pt-24 pb-16 sm:pt-28">
        <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
              {title}
            </h1>
            {user && !library.loading && (
              <p className="mt-1 text-sm text-neutral-400">
                {items.length} {items.length === 1 ? "movie" : "movies"}
              </p>
            )}
          </div>

          {user && items.length > 1 && (
            <div className="flex gap-2">
              <div className="relative flex-1 sm:w-56 sm:flex-none">
                <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-500" />
                <input
                  type="search"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  placeholder="Filter…"
                  aria-label={`Filter ${title.toLowerCase()}`}
                  className="h-10 w-full rounded-full border border-white/15 bg-white/5 pr-3 pl-9 text-sm text-white placeholder:text-neutral-500 focus:border-red-600 focus:outline-none"
                />
              </div>
              <div className="relative">
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  aria-label="Sort by"
                  className="h-10 appearance-none rounded-full border border-white/15 bg-neutral-900 pr-9 pl-4 text-sm text-white focus:border-red-600 focus:outline-none"
                >
                  {Object.entries(SORTS).map(([id, s]) => (
                    <option key={id} value={id}>
                      {id === "recent" && timeField === "watchedAt" ? "Recently watched" : s.label}
                    </option>
                  ))}
                </select>
                <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-neutral-400" />
              </div>
            </div>
          )}
        </div>

        {content}
      </section>
    </div>
  );
}
