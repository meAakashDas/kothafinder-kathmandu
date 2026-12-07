import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getRooms } from "../../api/room.js";
import { formatNPR } from "../../utils/formatters.js";
import Container from "../layout/Container.jsx";
import Card from "../ui/Card.jsx";
import Badge from "../ui/Badge.jsx";
import Loader from "../ui/Loader.jsx";
import Alert from "../ui/Alert.jsx";
import EmptyState from "../ui/EmptyState.jsx";
import Button from "../ui/Button.jsx";

const FALLBACK_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 500'%3E%3Crect width='800' height='500' fill='%23f0f1f4'/%3E%3Cpath d='M250 320l150-130 150 130v100H250V320z' fill='%23d8dce3'/%3E%3Crect x='365' y='340' width='70' height='80' rx='6' fill='%230f766e' fill-opacity='0.25'/%3E%3C/svg%3E";

export function FeaturedRooms() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadFeatured() {
      setLoading(true);
      setError("");
      try {
        const data = await getRooms({ limit: 3, sort: "newest" });
        if (active) {
          setRooms(Array.isArray(data?.rooms) ? data.rooms : []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load featured rooms.");
          setRooms([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadFeatured();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="py-16 sm:py-20">
      <Container>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-accent">
              Latest Verified Listings
            </p>
            <h2 className="display mt-1.5 text-2xl sm:text-3xl font-bold text-ink">
              Featured Rooms in Kathmandu
            </h2>
          </div>
          <Link
            to="/rooms"
            className="text-sm font-semibold text-accent hover:text-accent-hover transition-colors"
          >
            View all rooms &rarr;
          </Link>
        </div>

        <div className="mt-8">
          {loading ? (
            <Loader text="Loading featured rooms..." />
          ) : error ? (
            <Alert variant="warning" title="Listings temporarily unavailable">
              {error}
            </Alert>
          ) : rooms.length === 0 ? (
            <EmptyState
              title="No approved rooms yet"
              description="Check back shortly or browse all available areas in Kathmandu Valley."
              action={
                <Link to="/rooms">
                  <Button variant="outline" size="sm">
                    Browse Rooms
                  </Button>
                </Link>
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {rooms.map((room) => (
                <Link
                  key={room.id}
                  to={`/rooms/${room.id}`}
                  className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 rounded-xl"
                >
                  <Card
                    padding="none"
                    className="h-full overflow-hidden transition-shadow duration-200 group-hover:shadow-md flex flex-col"
                  >
                    <div className="relative aspect-16/10 bg-surface-muted overflow-hidden">
                      <img
                        src={room.image_url || FALLBACK_IMAGE}
                        alt={room.title}
                        onError={(event) => {
                          event.currentTarget.onerror = null;
                          event.currentTarget.src = FALLBACK_IMAGE;
                        }}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                      {room.owner_verified && (
                        <div className="absolute top-3 left-3">
                          <Badge variant="verified">Verified Owner</Badge>
                        </div>
                      )}
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="info">{room.room_type}</Badge>
                          <Badge variant="default">
                            Water: {room.water_supply}
                          </Badge>
                        </div>
                        <h3 className="mt-3 text-base font-semibold text-ink group-hover:text-accent transition-colors line-clamp-2">
                          {room.title}
                        </h3>
                        <p className="mt-1 text-sm text-ink-muted">
                          {room.area}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-border flex items-baseline justify-between">
                        <div>
                          <span className="text-lg font-bold text-ink">
                            {formatNPR(room.monthly_rent)}
                          </span>
                          <span className="text-xs text-ink-muted"> / month</span>
                        </div>
                        <span className="text-xs font-semibold text-accent">
                          View details &rarr;
                        </span>
                      </div>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}

export default FeaturedRooms;
