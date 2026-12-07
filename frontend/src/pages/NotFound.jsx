import { Link } from "react-router-dom";
import Container from "../components/layout/Container.jsx";
import Button from "../components/ui/Button.jsx";
import Card from "../components/ui/Card.jsx";

export default function NotFound() {
  return (
    <section className="py-20 sm:py-28">
      <Container>
        <Card className="mx-auto max-w-lg text-center" padding="lg" elevated>
          <p className="text-xs font-semibold uppercase tracking-wider text-accent">
            404 Error
          </p>
          <h1 className="display mt-2 text-3xl sm:text-4xl font-bold text-ink">
            Page not found
          </h1>
          <p className="mt-3 text-sm text-ink-secondary leading-relaxed">
            The page you requested does not exist or may have been moved. Return
            to KothaFinder to continue browsing rooms in Kathmandu.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link to="/">
              <Button variant="primary" size="md">
                Back to Home
              </Button>
            </Link>
            <Link to="/rooms">
              <Button variant="outline" size="md">
                Browse Rooms
              </Button>
            </Link>
          </div>
        </Card>
      </Container>
    </section>
  );
}
