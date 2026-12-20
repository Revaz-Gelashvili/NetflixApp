import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { CloseIcon, SearchIcon } from "../Icons/Icons";

const DEBOUNCE_MS = 400;

/**
 * Search lives in the URL (/?q=...), so results can be shared, survive a
 * reload, and work from any page. Every Search instance stays in sync.
 */
export default function Search({ autoFocus = false, className = "" }) {
  const [params] = useSearchParams();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const inputRef = useRef(null);

  const urlQuery = pathname === "/" ? (params.get("q") ?? "") : "";
  const [value, setValue] = useState(urlQuery);
  const [syncedQuery, setSyncedQuery] = useState(urlQuery);
  if (syncedQuery !== urlQuery) {
    setSyncedQuery(urlQuery);
    setValue(urlQuery);
  }

  const go = (raw) => {
    const q = raw.trim();
    if (q === urlQuery.trim()) return;
    navigate(q ? `/?q=${encodeURIComponent(q)}` : "/", {
      replace: pathname === "/" && Boolean(urlQuery) && Boolean(q),
    });
  };

  useEffect(() => {
    const q = value.trim();
    if (q === urlQuery.trim() || (!q && pathname !== "/")) return;
    const timer = setTimeout(() => {
      navigate(q ? `/?q=${encodeURIComponent(q)}` : "/", {
        replace: pathname === "/" && Boolean(urlQuery) && Boolean(q),
      });
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [value, urlQuery, pathname, navigate]);

  return (
    <form
      role="search"
      className={`relative ${className}`}
      onSubmit={(e) => {
        e.preventDefault();
        go(value);
        inputRef.current?.blur();
      }}
    >
      <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-neutral-400" />
      <input
        ref={inputRef}
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => e.key === "Escape" && setValue("")}
        placeholder="Search movies…"
        aria-label="Search movies"
        autoFocus={autoFocus}
        enterKeyHint="search"
        className="h-10 w-full rounded-full border border-white/15 bg-white/5 pr-9 pl-10 text-sm text-white placeholder:text-neutral-500 transition-colors focus:border-red-600 focus:bg-white/10 focus:outline-none"
      />
      {value && (
        <button
          type="button"
          onClick={() => {
            setValue("");
            inputRef.current?.focus();
          }}
          aria-label="Clear search"
          className="absolute top-1/2 right-2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-neutral-400 hover:bg-white/10 hover:text-white"
        >
          <CloseIcon className="size-4" />
        </button>
      )}
    </form>
  );
}
