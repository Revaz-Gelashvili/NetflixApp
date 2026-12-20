import React from "react";
import LibraryView from "../Library/LibraryView";
import { CheckIcon } from "../Icons/Icons";

export default function Watched() {
  return (
    <LibraryView
      kind="watched"
      title="Watched"
      timeField="watchedAt"
      icon={CheckIcon}
      empty={{
        title: "Nothing watched yet",
        text: "Mark a movie as watched with the check button and it moves here from your wishlist.",
        action: { to: "/wishlist", label: "Open wishlist" },
      }}
    />
  );
}
