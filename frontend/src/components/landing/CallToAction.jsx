import { Link } from "react-router-dom";
import Container from "../layout/Container.jsx";
import Button from "../ui/Button.jsx";

export function CallToAction() {
  return (
    <section className="pb-16 sm:pb-20">
      <Container>
        <div className="rounded-2xl bg-ink text-white p-8 sm:p-12 shadow-lg flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <h2 className="display text-2xl sm:text-3xl font-bold text-white">
              Ready to find or list a room in Kathmandu?
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-white/80 leading-relaxed">
              Seekers can compare verified rooms in minutes. Room owners can
              publish listings for admin review and manage viewing requests in
              one place.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link to="/rooms">
              <Button variant="primary" size="lg">
                Browse Rooms
              </Button>
            </Link>
            <Link to="/register">
              <Button
                variant="outline"
                size="lg"
                className="bg-white/10 text-white border-white/25 hover:bg-white/20"
              >
                List Your Room
              </Button>
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}

export default CallToAction;
