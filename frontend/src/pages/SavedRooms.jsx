import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getSavedRooms, unsaveRoom } from "../api/saved.js";
import Container from "../components/layout/Container.jsx";
import RoomCard from "../components/rooms/RoomCard.jsx";
import Loader from "../components/ui/Loader.jsx";
import Alert from "../components/ui/Alert.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import Button from "../components/ui/Button.jsx";

export default function SavedRooms() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [removingId, setRemovingId] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadSaved() {
      setLoading(true);
      setError("");
      try {
        const data = await getSavedRooms();
        if (active) {
          const list = Array.isArray(data?.rooms) ? data.rooms : [];
          setRooms(list.map((room) => ({ ...room, is_saved: true })));
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Failed to load saved rooms.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadSaved();
    return () => {
      active = false;
    };
  }, []);

  async function handleUnsave(room) {
    setRemovingId(room.id);
    setError("");
    setNotice("");
    try {
      await unsaveRoom(room.id);
      setRooms((prev) => prev.filter((item) => item.id !== room.id));
      setNotice("Room removed from saved list.");
    } catch (err) {
      setError(err.message || "Unable to remove room from saved list.");
    } finally {
      setRemovingId(null);
    }
  }

  return (
    <section className="py-10 sm:py-12">
      <Container className="space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-accent">
            Your Shortlist
          </p>
          <h1 className="display mt-1 text-3xl font-bold text-ink">
            Saved Rooms
          </h1>
          <p className="mt-1.5 text-sm text-ink-secondary">
            Compare your shortlisted rooms across Kathmandu before scheduling
            visits.
          </p>
        </div>

        <Alert type="success">{notice}</Alert>
        <Alert type="error">{error}</Alert>

        {loading ? (
          <Loader text="Loading saved rooms..." />
        ) : rooms.length === 0 ? (
          <EmptyState
            title="No saved rooms yet"
            description="Bookmark rooms while browsing Kathmandu neighborhoods to compare rent, water supply, and amenities here."
            action={
              <Link to="/rooms">
                <Button variant="primary" size="md">
                  Browse Rooms
                </Button>
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {rooms.map((room) => (
              <RoomCard
                key={room.id}
                room={{ ...room, is_saved: true }}
                onToggleSave={handleUnsave}
                saving={removingId === room.id}
              />
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
