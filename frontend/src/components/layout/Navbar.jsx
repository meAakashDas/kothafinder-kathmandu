import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth.js";
import Container from "./Container.jsx";
import Button from "../ui/Button.jsx";
import Badge from "../ui/Badge.jsx";

function navLinkClass({ isActive }) {
  return [
    "px-3 py-1.5 rounded-lg text-sm font-medium transition-colors duration-150",
    isActive
      ? "bg-accent-soft text-accent"
      : "text-ink-secondary hover:text-ink hover:bg-surface-muted",
  ].join(" ");
}

function mobileNavLinkClass({ isActive }) {
  return [
    "block px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors duration-150",
    isActive
      ? "bg-accent-soft text-accent"
      : "text-ink-secondary hover:text-ink hover:bg-surface-muted",
  ].join(" ");
}

export function Navbar() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.search]);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logout();
      navigate("/");
    } finally {
      setLoggingOut(false);
    }
  }

  const roleLinks = [];
  if (user) {
    roleLinks.push({ to: "/dashboard", label: "Dashboard" });
    if (user.role === "seeker") {
      roleLinks.push({ to: "/saved", label: "Saved" });
      roleLinks.push({ to: "/inquiries", label: "Inquiries" });
    } else if (user.role === "owner") {
      roleLinks.push({ to: "/owner/rooms", label: "My Rooms" });
      roleLinks.push({ to: "/inquiries", label: "Inquiries" });
    } else if (user.role === "admin") {
      roleLinks.push({ to: "/admin", label: "Admin" });
    }
  }

  return (
    <header className="glass-surface sticky top-0 z-40 border-b border-border">
      <Container>
        <div className="flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Link
              to="/"
              className="flex items-center gap-2.5 text-ink font-semibold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 rounded-lg"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-white shadow-sm">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-5 w-5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1v-9.5Z"
                  />
                </svg>
              </span>
              <span className="text-base font-bold tracking-tight">
                KothaFinder
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
              <NavLink to="/" end className={navLinkClass}>
                Home
              </NavLink>
              <NavLink to="/rooms" className={navLinkClass}>
                Browse Rooms
              </NavLink>
              {roleLinks.map((item) => (
                <NavLink key={item.to} to={item.to} className={navLinkClass}>
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                <div className="flex items-center gap-2 rounded-full bg-surface px-3 py-1.5 border border-border shadow-sm">
                  <span className="text-xs font-medium text-ink max-w-36 truncate">
                    {user.name}
                  </span>
                  <Badge variant={user.is_verified ? "verified" : "info"}>
                    {user.role}
                  </Badge>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleLogout}
                  loading={loggingOut}
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    Login
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant="primary" size="sm">
                    Register
                  </Button>
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="md:hidden inline-flex items-center justify-center rounded-lg p-2 text-ink-secondary hover:bg-surface-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 cursor-pointer"
          >
            {menuOpen ? (
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-5 w-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18 18 6M6 6l12 12"
                />
              </svg>
            ) : (
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-5 w-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            )}
          </button>
        </div>

        {menuOpen && (
          <div className="md:hidden border-t border-border py-4 space-y-3">
            <nav className="space-y-1" aria-label="Mobile navigation">
              <NavLink to="/" end className={mobileNavLinkClass}>
                Home
              </NavLink>
              <NavLink to="/rooms" className={mobileNavLinkClass}>
                Browse Rooms
              </NavLink>
              {roleLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={mobileNavLinkClass}
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <div className="border-t border-border pt-3">
              {user ? (
                <div className="flex items-center justify-between gap-3 px-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-sm font-medium text-ink truncate">
                      {user.name}
                    </span>
                    <Badge variant={user.is_verified ? "verified" : "info"}>
                      {user.role}
                    </Badge>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleLogout}
                    loading={loggingOut}
                  >
                    Logout
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <Link to="/login">
                    <Button variant="outline" size="md" fullWidth>
                      Login
                    </Button>
                  </Link>
                  <Link to="/register">
                    <Button variant="primary" size="md" fullWidth>
                      Register
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </Container>
    </header>
  );
}

export default Navbar;
