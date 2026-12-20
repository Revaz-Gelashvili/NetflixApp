const IMAGE_BASE = "https://image.tmdb.org/t/p";

export const imageUrl = (path, size = "w500") =>
  path ? `${IMAGE_BASE}/${size}${path}` : null;

/**
 * Normalizes a TMDB movie or a stored library entry into the shape kept in
 * Firestore. Firestore rejects `undefined`, so every field gets a default.
 * Legacy entries stored the TMDB backdrop under `poster`; that is kept as is.
 */
export function toLibraryMovie(movie) {
  return {
    id: movie.id,
    title: movie.title ?? movie.name ?? "Untitled",
    poster: movie.poster ?? movie.poster_path ?? null,
    backdrop: movie.backdrop ?? movie.backdrop_path ?? null,
    release_date: movie.release_date || "",
    vote_average: Number(movie.vote_average) || 0,
  };
}

export const getYear = (date) => (date ? date.slice(0, 4) : "");

export const formatRating = (value) =>
  Number(value) > 0 ? Number(value).toFixed(1) : null;

export function formatRuntime(minutes) {
  if (!minutes) return "";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h ? `${h}h ${m}m` : `${m}m`;
}

export const formatMoney = (value) =>
  value > 0
    ? new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
      }).format(value)
    : "—";

/** Accepts a Firestore Timestamp, Date, number or nothing. */
export function toMillis(value) {
  if (!value) return 0;
  if (typeof value === "number") return value;
  if (typeof value.toMillis === "function") return value.toMillis();
  if (value instanceof Date) return value.getTime();
  return 0;
}

export function formatDate(value) {
  const ms = toMillis(value);
  if (!ms) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(ms);
}

export function uniqueById(list) {
  const seen = new Set();
  return list.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}
