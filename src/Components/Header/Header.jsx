import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useAuth, useLibrary } from "../../Context/contexts";
import Logo from "./Logo";
import { NAV_LINKS, useLogout } from "./nav";
import Search from "../Search/Search";
import Sidebar from "../SideBar/Sidebar";
import { CloseIcon, LogoutIcon, MenuIcon, SearchIcon } from "../Icons/Icons";

function UserMenu({ user }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const handleLogout = useLogout();

  useEffect(() => {
    if (!open) return;
    const onPointer = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Account menu"
        className="grid size-9 place-items-center rounded-full bg-linear-to-br from-red-500 to-red-800 text-sm font-bold text-white uppercase ring-2 ring-transparent transition hover:ring-white/30"
      >
        {user.email?.[0] ?? "?"}
      </button>
      {open && (
        <div
          role="menu"
          className="fade-up absolute top-12 right-0 w-64 overflow-hidden rounded-xl border border-white/10 bg-neutral-950/95 shadow-2xl shadow-black/60 backdrop-blur-xl"
        >
          <div className="border-b border-white/10 px-4 py-3">
            <p className="text-[10px] tracking-widest text-neutral-500 uppercase">
              Signed in as
            </p>
            <p className="mt-1 truncate text-sm font-medium text-white">
              {user.email}
            </p>
          </div>
          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-neutral-300 transition hover:bg-red-600/15 hover:text-white"
          >
            <LogoutIcon className="size-4" />
            Log out
          </button>
        </div>
      )}
    </div>
  );
}

export default function Header() {
  const { user, initializing } = useAuth();
  const library = useLibrary();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(() => window.scrollY > 10);

  // Close the drawer whenever the route changes.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMenuOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const solid = scrolled || menuOpen || searchOpen;

  return (
    <>
      <header
        data-cinema="ui"
        className={`fixed inset-x-0 top-0 z-50 pt-[env(safe-area-inset-top)] transition-colors duration-300 ${
          solid
            ? "border-b border-white/10 bg-black/80 backdrop-blur-xl"
            : "border-b border-transparent bg-linear-to-b from-black/80 to-transparent"
        }`}
      >
        <div className="page-container flex h-16 items-center gap-4 lg:gap-6">
          <Logo />

          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex items-center gap-1 text-sm font-medium">
              {NAV_LINKS.map(({ to, label, end, count }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    end={end}
                    className={({ isActive }) =>
                      `inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 transition-colors ${
                        isActive
                          ? "bg-white/10 text-white"
                          : "text-neutral-400 hover:text-white"
                      }`
                    }
                  >
                    {label}
                    {count && user && library[count].length > 0 && (
                      <span className="min-w-5 rounded-full bg-red-600 px-1.5 text-center text-[11px] leading-5 font-bold text-white">
                        {library[count].length}
                      </span>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <Search className="hidden w-48 md:block lg:w-72" />

            <button
              type="button"
              onClick={() => setSearchOpen((o) => !o)}
              aria-label={searchOpen ? "Close search" : "Open search"}
              aria-expanded={searchOpen}
              className="grid size-10 place-items-center rounded-full text-white transition hover:bg-white/10 md:hidden"
            >
              {searchOpen ? (
                <CloseIcon className="size-5" />
              ) : (
                <SearchIcon className="size-5" />
              )}
            </button>

            {!initializing &&
              (user ? (
                <div className="hidden md:block">
                  <UserMenu user={user} />
                </div>
              ) : (
                <Link
                  to="/signin"
                  state={{ from: pathname }}
                  className="hidden h-9 shrink-0 items-center rounded-full bg-red-600 px-4 text-sm font-semibold whitespace-nowrap text-white transition hover:bg-red-500 md:inline-flex"
                >
                  Sign in
                </Link>
              ))}

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className="grid size-10 place-items-center rounded-full text-white transition hover:bg-white/10 md:hidden"
            >
              <MenuIcon className="size-6" />
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="page-container fade-up pb-3 md:hidden">
            <Search autoFocus />
          </div>
        )}
      </header>

      <Sidebar isOpen={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
