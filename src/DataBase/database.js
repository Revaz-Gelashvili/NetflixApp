import { doc, runTransaction } from "firebase/firestore";
import { db } from "./firebase.js";
import { toLibraryMovie } from "../utils/movie.js";

/**
 * Read-modify-write of users/{uid} inside a transaction. Items are matched by
 * movie id, not by deep equality as arrayRemove does, so entries whose rating
 * changed on TMDB since they were saved can still be removed, and the same
 * movie is never stored twice.
 */
async function mutateLibrary(uid, update) {
  const ref = doc(db, "users", uid);
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    const data = snap.exists() ? snap.data() : {};
    const next = update({
      wishlist: data.wishlist ?? [],
      watched: data.watched ?? [],
    });
    tx.set(ref, next, { merge: true });
  });
}

export const addToWishlist = (uid, movie) =>
  mutateLibrary(uid, ({ wishlist }) => ({
    wishlist: wishlist.some((m) => m.id === movie.id)
      ? wishlist
      : [...wishlist, { ...toLibraryMovie(movie), addedAt: Date.now() }],
  }));

export const removeFromWishlist = (uid, movieId) =>
  mutateLibrary(uid, ({ wishlist }) => ({
    wishlist: wishlist.filter((m) => m.id !== movieId),
  }));

/** Marks a movie as watched and takes it off the wishlist. */
export const addToWatched = (uid, movie) =>
  mutateLibrary(uid, ({ wishlist, watched }) => ({
    wishlist: wishlist.filter((m) => m.id !== movie.id),
    watched: [
      ...watched.filter((m) => m.id !== movie.id),
      { ...toLibraryMovie(movie), watchedAt: new Date() },
    ],
  }));

export const removeFromWatched = (uid, movieId) =>
  mutateLibrary(uid, ({ watched }) => ({
    watched: watched.filter((m) => m.id !== movieId),
  }));
