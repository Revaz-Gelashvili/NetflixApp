import React from "react";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { EmptyState } from "../UI/UI";
import { FilmIcon } from "../Icons/Icons";

export default function NotFound() {
  useDocumentTitle("Page not found");
  return (
    <div data-cinema="ui" className="flex min-h-[80svh] items-center pt-16">
      <EmptyState
        icon={FilmIcon}
        title="This page is not in our catalogue"
        text="The link may be broken or the page was moved."
        action={{ to: "/", label: "Back to home" }}
      />
    </div>
  );
}
