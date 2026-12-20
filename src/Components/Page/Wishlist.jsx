import React from "react";
import LibraryView from "../Library/LibraryView";
import { HeartIcon } from "../Icons/Icons";

export default function Wishlist() {
  return (
    <LibraryView
      kind="wishlist"
      title="Wishlist"
      timeField="addedAt"
      icon={HeartIcon}
      empty={{
        title: "Your wishlist is empty",
        text: "Tap the heart on any movie to save it here for later.",
        action: { to: "/", label: "Browse movies" },
      }}
    />
  );
}
