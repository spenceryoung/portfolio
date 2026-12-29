import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router";

const navLinks = [
  { label: "About", to: "/about" },
  { label: "Projects", to: "/projects" },
  { label: "Experience", to: "/experience" },
  { label: "AL Weather", to: "/weather" }
];

export default function Header() {
  const { pathname } = useLocation();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const menuOpen = openPath === pathname;
  const closeMenu = () => setOpenPath(null);

  // The page changed while the menu was open: forget the old path so the menu can't reopen when you come back to it.
  if (openPath !== null && openPath !== pathname) {
    setOpenPath(null);
  }

  // While the menu is open: stop the page behind it from scrolling and let the Escape key close it.
  useEffect(() => {
    if (!menuOpen) return;

    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenPath(null);
    };
    window.addEventListener("keydown", handleKeyDown);

    // Cleanup: runs when the menu closes (or the component goes away)
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <>
      <header className="sticky top-0 z-50 bg-zinc-950 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between safe-area-x">
          <Link to="/" onClick={() => { if (pathname === "/") closeMenu(); }} className="font-mono text-lg font-bold">
            <span className="text-sky-400">&lt;</span>
            Spencer Young
            <span className="text-sky-400"> /&gt;</span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-8 md:flex">
            {navLinks.map((link) => (
              <NavLink key={link.to} to={link.to} className={desktopLinkClass}>
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Hamburger button */}
          <button
            type="button"
            onClick={() => setOpenPath(menuOpen ? null : pathname)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            className="rounded-lg p-2 text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-zinc-100 md:hidden"
          >
            {menuOpen ? (
              <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            ) : (
              <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>
        </div>
      </header>

      {/* Full-screen mobile menu: a sibling of <header>, not inside it */}
      {menuOpen && (
        <nav
          id="mobile-menu"
          className="fixed inset-x-0 bottom-0 top-16 z-40 flex flex-col items-center justify-center gap-8 bg-zinc-900 md:hidden"
        >
          {navLinks.map((link) => (
            <NavLink key={link.to} to={link.to} onClick={() => { if (link.to === pathname) closeMenu(); }} className={mobileLinkClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>
      )}
    </>
  );
}

function desktopLinkClass({ isActive }: { isActive: boolean }) {
  return `text-sm font-medium transition-colors hover:text-zinc-100 ${isActive ? "text-sky-400" : "text-zinc-400"}`;
}

function mobileLinkClass({ isActive }: { isActive: boolean }) {
  return `text-3xl font-semibold transition-colors hover:text-zinc-100 ${isActive ? "text-sky-400" : "text-zinc-300"}`;
}