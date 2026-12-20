import React from "react";
import { Link } from "react-router-dom";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import backgroundVideo from "../../assets/bg-video.mp4";

export function Spinner({ className = "size-10" }) {
  return (
    <div
      role="status"
      aria-label="Loading"
      className={`${className} animate-spin rounded-full border-2 border-white/10 border-t-red-600`}
    />
  );
}

export function PageLoader() {
  return (
    <div className="flex min-h-[70svh] items-center justify-center">
      <Spinner />
    </div>
  );
}

export function MovieGrid({ children }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-5 min-[480px]:grid-cols-3 sm:gap-x-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7">
      {children}
    </div>
  );
}

export function SkeletonGrid({ count = 14 }) {
  return (
    <MovieGrid>
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          className="aspect-2/3 animate-pulse rounded-xl bg-white/5 ring-1 ring-white/5"
        />
      ))}
    </MovieGrid>
  );
}

export function EmptyState({ icon: Icon, title, text, action, children }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-20 text-center">
      {Icon && (
        <div className="mb-5 grid size-16 place-items-center rounded-full bg-white/5 ring-1 ring-white/10">
          <Icon className="size-7 text-red-500" />
        </div>
      )}
      <h2 className="text-xl font-bold text-white sm:text-2xl">{title}</h2>
      {text && <p className="mt-2 text-neutral-400">{text}</p>}
      {action && (
        <Link
          to={action.to}
          state={action.state}
          className="mt-6 inline-flex h-11 items-center rounded-full bg-red-600 px-6 text-sm font-semibold text-white transition hover:bg-red-500"
        >
          {action.label}
        </Link>
      )}
      {children}
    </div>
  );
}

/**
 * The brand background video, only on wider screens that allow motion:
 * the file is 5 MB, too heavy to autoplay on phones.
 */
export function AmbientBackground() {
  const showVideo = useMediaQuery(
    "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
  );

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
      {showVideo && (
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          className="video-fade-in h-full w-full object-cover"
        >
          <source src={backgroundVideo} type="video/mp4" />
        </video>
      )}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(220,38,38,0.12),transparent_60%)]" />
      <div className="absolute inset-0 bg-black/75" />
    </div>
  );
}
