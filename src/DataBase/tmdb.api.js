// TMDB v3 keys are client-side keys; override with VITE_TMDB_API_KEY in .env.local.
const API_KEY =
  import.meta.env.VITE_TMDB_API_KEY || "7f911a9b92625a0b62ba46d978ca4e33";
const BASE_URL = "https://api.themoviedb.org/3";

export const CATEGORIES = [
  { id: "popular", label: "Popular" },
  { id: "now_playing", label: "Now Playing" },
  { id: "top_rated", label: "Top Rated" },
  { id: "upcoming", label: "Upcoming" },
];

async function request(path, params = {}, signal) {
  const url = new URL(`${BASE_URL}${path}`);
  url.search = new URLSearchParams({
    api_key: API_KEY,
    language: "en-US",
    ...params,
  }).toString();

  const response = await fetch(url, { signal });
  if (!response.ok) {
    const error = new Error(`TMDB request failed: ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

export const getMovies = (category, page = 1, signal) =>
  request(`/movie/${category}`, { page }, signal);

export const searchMovies = (query, page = 1, signal) =>
  request("/search/movie", { query, page, include_adult: "false" }, signal);

export const getTrending = (signal) =>
  request("/trending/movie/week", {}, signal);

export const getMovieDetails = (id, signal) =>
  request(
    `/movie/${id}`,
    { append_to_response: "videos,credits,recommendations" },
    signal,
  );

export const getMovieVideos = (id, signal) =>
  request(`/movie/${id}/videos`, {}, signal);

export function pickTrailer(videos) {
  const youtube = (videos?.results ?? []).filter((v) => v.site === "YouTube");
  return (
    youtube.find((v) => v.type === "Trailer" && v.official) ??
    youtube.find((v) => v.type === "Trailer") ??
    youtube.find((v) => v.type === "Teaser") ??
    null
  );
}
