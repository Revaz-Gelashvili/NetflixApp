import React from "react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer data-cinema="ui" className="relative z-10 mt-auto border-t border-white/10 bg-black">
      <div className="page-container flex flex-col gap-3 py-8 text-sm text-neutral-500 sm:flex-row sm:items-center sm:justify-between">
        <p>
          <Link to="/" className="font-black tracking-tighter text-red-600 uppercase">
            WishList.TV
          </Link>{" "}
          — keep track of what to watch next.
        </p>
        <p className="text-xs">
          Movie data and images from{" "}
          <a
            href="https://www.themoviedb.org/"
            target="_blank"
            rel="noreferrer"
            className="text-neutral-400 underline-offset-2 hover:text-white hover:underline"
          >
            TMDB
          </a>
          . This product uses the TMDB API but is not endorsed or certified by
          TMDB.
        </p>
      </div>
    </footer>
  );
}
