import React, { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../DataBase/firebase";
import { LibraryContext, useAuth } from "./contexts";

const EMPTY = { uid: null, wishlist: [], watched: [], error: null };

/** One Firestore subscription to users/{uid}, shared by the whole app. */
export function LibraryProvider({ children }) {
  const { user } = useAuth();
  const uid = user?.uid ?? null;
  const [snapshot, setSnapshot] = useState(EMPTY);

  useEffect(() => {
    if (!uid) return;
    return onSnapshot(
      doc(db, "users", uid),
      (snap) => {
        const data = snap.data() ?? {};
        setSnapshot({
          uid,
          wishlist: data.wishlist ?? [],
          watched: data.watched ?? [],
          error: null,
        });
      },
      (error) => {
        console.error("Library subscription failed:", error);
        setSnapshot({ ...EMPTY, uid, error });
      },
    );
  }, [uid]);

  const current = uid && snapshot.uid === uid ? snapshot : EMPTY;

  const value = {
    wishlist: current.wishlist,
    watched: current.watched,
    error: current.error,
    loading: Boolean(uid) && snapshot.uid !== uid,
    wishlistIds: new Set(current.wishlist.map((m) => m.id)),
    watchedIds: new Set(current.watched.map((m) => m.id)),
  };

  return (
    <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>
  );
}
