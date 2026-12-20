import { useState } from "react";
import { useLocation } from "react-router-dom";
import { useAuth, useLibrary, useToast } from "../Context/contexts";
import {
  addToWatched,
  addToWishlist,
  removeFromWatched,
  removeFromWishlist,
} from "../DataBase/database";

/**
 * Wishlist / watched toggles for one movie, with an optimistic state while the
 * Firestore write is in flight and a toast for the result.
 */
export function useMovieActions(movie) {
  const { user } = useAuth();
  const { wishlistIds, watchedIds } = useLibrary();
  const toast = useToast();
  const location = useLocation();
  const [pending, setPending] = useState({});

  const id = movie?.id;
  const inWishlist = pending.wishlist ?? wishlistIds.has(id);
  const watched = pending.watched ?? watchedIds.has(id);

  const requireUser = () => {
    if (user) return true;
    toast.show("Sign in to save movies to your lists.", {
      action: { label: "Sign in", to: "/signin", state: { from: location } },
    });
    return false;
  };

  const run = async (key, next, write, successMessage, action) => {
    if (!requireUser() || pending[key] !== undefined) return;
    setPending((p) => ({ ...p, [key]: next }));
    try {
      await write();
      toast.show(successMessage, { type: "success", action });
    } catch (error) {
      console.error(error);
      toast.show("Could not save the change. Check your connection.", {
        type: "error",
      });
    } finally {
      setPending((p) => {
        const rest = { ...p };
        delete rest[key];
        return rest;
      });
    }
  };

  const toggleWishlist = () =>
    inWishlist
      ? run(
          "wishlist",
          false,
          () => removeFromWishlist(user.uid, id),
          `Removed “${movie.title}” from your wishlist`,
          {
            label: "Undo",
            onClick: () => addToWishlist(user.uid, movie).catch(console.error),
          },
        )
      : run(
          "wishlist",
          true,
          () => addToWishlist(user.uid, movie),
          `Added “${movie.title}” to your wishlist`,
          { label: "View", to: "/wishlist" },
        );

  const toggleWatched = () =>
    watched
      ? run(
          "watched",
          false,
          () => removeFromWatched(user.uid, id),
          `Removed “${movie.title}” from watched`,
        )
      : run(
          "watched",
          true,
          () => addToWatched(user.uid, movie),
          `Marked “${movie.title}” as watched`,
          { label: "View", to: "/watched" },
        );

  return {
    inWishlist,
    watched,
    toggleWishlist,
    toggleWatched,
    busy: Object.keys(pending).length > 0,
  };
}
