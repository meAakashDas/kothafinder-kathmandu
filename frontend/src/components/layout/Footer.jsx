import { Link } from "react-router-dom";
import Container from "./Container.jsx";

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface py-10 mt-16">
      <Container>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-md">
            <Link to="/" className="text-base font-bold text-ink tracking-tight">
              KothaFinder
            </Link>
            <p className="mt-1.5 text-sm text-ink-muted leading-relaxed">
              Verified room and flat listings across Kathmandu Valley with clear
              NPR rent breakdowns, water schedules, and direct owner viewing
              requests.
            </p>
          </div>

          <nav className="flex flex-wrap items-center gap-5 text-sm font-medium text-ink-secondary">
            <Link to="/" className="hover:text-ink transition-colors">
              Home
            </Link>
            <Link to="/rooms" className="hover:text-ink transition-colors">
              Browse Rooms
            </Link>
            <Link to="/terms" className="hover:text-ink transition-colors">
              Terms
            </Link>
          </nav>
        </div>

        <div className="mt-8 border-t border-border pt-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs text-ink-muted">
          <p>&copy; {new Date().getFullYear()} KothaFinder. All rights reserved.</p>
          <p>Kathmandu, Lalitpur &amp; Bhaktapur Room Finder</p>
        </div>
      </Container>
    </footer>
  );
}

export default Footer;
