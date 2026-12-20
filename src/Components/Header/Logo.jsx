import React from "react";
import { Link } from "react-router-dom";

export default function Logo({ className = "" }) {
  return (
    <Link
      to="/"
      aria-label="WishList.TV home"
      className={`shrink-0 text-xl font-black tracking-tighter text-red-600 uppercase sm:text-2xl ${className}`}
    >
      WishList<span className="text-white">.TV</span>
    </Link>
  );
}
