import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Container from "../layout/Container.jsx";
import Select from "../ui/Select.jsx";
import Button from "../ui/Button.jsx";
import { KATHMANDU_AREAS, ROOM_TYPES } from "../../utils/constants.js";

const QUICK_AREAS = [
  "New Baneshwor",
  "Koteshwor",
  "Lalitpur (Patan)",
  "Putalisadak",
  "Chabahil",
];

export function Hero() {
  const [area, setArea] = useState("");
  const [roomType, setRoomType] = useState("");
  const navigate = useNavigate();

  function handleSearch(event) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (area) {
      params.set("area", area);
    }
    if (roomType) {
      params.set("roomType", roomType);
    }
    const query = params.toString();
    navigate(`/rooms${query ? `?${query}` : ""}`);
  }

  return (
    <section className="relative overflow-hidden bg-surface border-b border-border py-16 sm:py-24">
      <Container>
        <div className="mx-auto max-w-4xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1 text-xs font-semibold text-accent border border-accent/20">
            Kathmandu Valley Room &amp; Flat Finder
          </p>

          <h1 className="display mt-6 text-4xl sm:text-5xl lg:text-6xl font-bold text-ink">
            Verified rooms across Kathmandu Valley with zero broker fees
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base sm:text-lg text-ink-secondary leading-relaxed">
            Compare honest NPR rent, security deposits, water supply schedules,
            and commute landmarks—then book direct visits with property owners.
          </p>

          <form
            onSubmit={handleSearch}
            className="mt-10 rounded-2xl bg-canvas p-3 sm:p-4 border border-border shadow-md"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
              <div className="sm:col-span-5 text-left">
                <Select
                  id="hero-area"
                  label="Area in Kathmandu Valley"
                  value={area}
                  onChange={(event) => setArea(event.target.value)}
                  options={KATHMANDU_AREAS}
                  placeholder="All areas"
                />
              </div>
              <div className="sm:col-span-4 text-left">
                <Select
                  id="hero-room-type"
                  label="Room Type"
                  value={roomType}
                  onChange={(event) => setRoomType(event.target.value)}
                  options={ROOM_TYPES}
                  placeholder="Any room type"
                />
              </div>
              <div className="sm:col-span-3">
                <Button type="submit" variant="primary" size="md" fullWidth>
                  Search Rooms
                </Button>
              </div>
            </div>
          </form>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs font-medium text-ink-muted mr-1">
              Popular areas:
            </span>
            {QUICK_AREAS.map((quickArea) => (
              <Link
                key={quickArea}
                to={`/rooms?area=${encodeURIComponent(quickArea)}`}
                className="tactile-press rounded-full bg-surface-muted px-3.5 py-1.5 text-xs font-medium text-ink-secondary border border-border hover:border-accent/40 hover:bg-accent-soft hover:text-accent transition-colors"
              >
                {quickArea}
              </Link>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}

export default Hero;
