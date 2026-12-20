import React, { useEffect } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useAuth, useLibrary } from "../../Context/contexts";
import Logo from "../Header/Logo";
import { NAV_LINKS, useLogout } from "../Header/nav";
import { CloseIcon, LogoutIcon } from "../Icons/Icons";

export default function Sidebar({ isOpen, onClose }) {
  const { user } = useAuth();
  const library = useLibrary();
  const { pathname } = useLocation();
  const handleLogout = useLogout();

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose]);

  return (
    <div
      className={`fixed inset-0 z-60 md:hidden ${isOpen ? "" : "pointer-events-none"}`}
      inert={!isOpen}
    >
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0"
        }`}
      />
      <aside
        id="mobile-menu"
        aria-label="Menu"
        className={`absolute inset-y-0 right-0 flex w-[min(20rem,85vw)] flex-col border-l border-white/10 bg-neutral-950 p-6 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl transition-transform duration-300 ease-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between">
          <Logo />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="-mr-2 grid size-10 place-items-center rounded-full text-white hover:bg-white/10"
          >
            <CloseIcon className="size-6" />
          </button>
        </div>

        <nav aria-label="Mobile" className="mt-10">
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map(({ to, label, end, count }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-xl px-4 py-3 text-lg font-semibold transition-colors ${
                      isActive
                        ? "bg-red-600/15 text-white"
                        : "text-neutral-400 hover:bg-white/5 hover:text-white"
                    }`
                  }
                >
                  {label}
                  {count && user && library[count].length > 0 && (
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-sm text-neutral-300">
                      {library[count].length}
                    </span>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-auto border-t border-white/10 pt-6">
          {user ? (
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <div className="grid size-10 shrink-0 place-items-center rounded-full bg-linear-to-br from-red-500 to-red-800 font-bold text-white uppercase">
                  {user.email?.[0] ?? "?"}
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] tracking-widest text-neutral-500 uppercase">
                    Account
                  </p>
                  <p className="truncate text-sm font-medium text-white">
                    {user.email}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  handleLogout();
                }}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-white/5 text-sm font-semibold text-white ring-1 ring-white/10 transition hover:bg-red-600/20 hover:ring-red-600/50"
              >
                <LogoutIcon className="size-4" />
                Log out
              </button>
            </div>
          ) : (
            <Link
              to="/signin"
              state={{ from: pathname }}
              onClick={onClose}
              className="flex h-11 w-full items-center justify-center rounded-xl bg-red-600 text-sm font-semibold text-white transition hover:bg-red-500"
            >
              Sign in
            </Link>
          )}
        </div>
      </aside>
    </div>
  );
}
