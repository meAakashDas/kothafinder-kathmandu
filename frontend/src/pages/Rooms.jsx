import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { getRooms } from "../api/room.js";
import { saveRoom, unsaveRoom } from "../api/saved.js";
import useAuth from "../hooks/useAuth.js";
import useDebounce from "../hooks/useDebounce.js";
import Container from "../components/layout/Container.jsx";
import RoomFilters from "../components/rooms/RoomFilters.jsx";
import RoomCard from "../components/rooms/RoomCard.jsx";
import Loader from "../components/ui/Loader.jsx";
import Alert from "../components/ui/Alert.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import Button from "../components/ui/Button.jsx";

export default function Rooms() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const urlSearch = searchParams.get("search") || "";
  const [searchInput, setSearchInput] = useState(urlSearch);
  const debouncedSearch = useDebounce(searchInput, 300);

  const [rooms, setRooms] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 9,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [savingRoomId, setSavingRoomId] = useState(null);

  const filters = useMemo(
    () => ({
      area: searchParams.get("area") || "",
      roomType: searchParams.get("roomType") || "",
      minRent: searchParams.get("minRent") || "",
      maxRent: searchParams.get("maxRent") || "",
      waterSupply: searchParams.get("waterSupply") || "",
      parking: searchParams.get("parking") || "",
      sort: searchParams.get("sort") || "newest",
      furnished: searchParams.get("furnished") === "true",
      wifi: searchParams.get("wifi") === "true",
      attachedBathroom: searchParams.get("attachedBathroom") === "true",
      kitchen: searchParams.get("kitchen") === "true",
    }),
    [searchParams]
  );

  const currentPage = Math.max(
    1,
    Number.parseInt(searchParams.get("page") || "1", 10) || 1
  );

  const activeCount = useMemo(() => {
    let count = 0;
    if (urlSearch.trim()) count += 1;
    if (filters.area) count += 1;
    if (filters.roomType) count += 1;
    if (filters.minRent) count += 1;
    if (filters.maxRent) count += 1;
    if (filters.waterSupply) count += 1;
    if (filters.parking) count += 1;
    if (filters.sort && filters.sort !== "newest") count += 1;
    if (filters.furnished) count += 1;
    if (filters.wifi) count += 1;
    if (filters.attachedBathroom) count += 1;
    if (filters.kitchen) count += 1;
    return count;
  }, [urlSearch, filters]);

  useEffect(() => {
    setSearchInput(urlSearch);
  }, [urlSearch]);

  useEffect(() => {
    if (debouncedSearch !== searchInput) {
      return;
    }
    const trimmed = debouncedSearch.trim();
    if (trimmed === urlSearch) {
      return;
    }

    const next = new URLSearchParams(searchParams);
    if (trimmed) {
      next.set("search", trimmed);
    } else {
      next.delete("search");
    }
    next.set("page", "1");
    setSearchParams(next, { replace: true });
  }, [debouncedSearch, searchInput, urlSearch, searchParams, setSearchParams]);

  useEffect(() => {
    let active = true;

    async function fetchRooms() {
      setLoading(true);
      setError("");
      try {
        const data = await getRooms({
          search: urlSearch.trim() || undefined,
          area: filters.area || undefined,
          roomType: filters.roomType || undefined,
          minRent: filters.minRent || undefined,
          maxRent: filters.maxRent || undefined,
          waterSupply: filters.waterSupply || undefined,
          parking: filters.parking || undefined,
          furnished: filters.furnished ? "true" : undefined,
          wifi: filters.wifi ? "true" : undefined,
          attachedBathroom: filters.attachedBathroom ? "true" : undefined,
          kitchen: filters.kitchen ? "true" : undefined,
          sort: filters.sort || "newest",
          page: currentPage,
          limit: 9,
        });

        if (active) {
          setRooms(Array.isArray(data?.rooms) ? data.rooms : []);
          if (data?.pagination) {
            setPagination(data.pagination);
          }
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Failed to load rooms.");
          setRooms([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchRooms();
    return () => {
      active = false;
    };
  }, [urlSearch, filters, currentPage, user?.id]);

  function handleFilterChange(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value !== "" && value !== null && value !== undefined) {
      next.set(key, String(value));
    } else {
      next.delete(key);
    }
    next.set("page", "1");
    setSearchParams(next);
  }

  function handleClearFilters() {
    setSearchInput("");
    setSearchParams({});
  }

  function handlePageChange(nextPage) {
    const next = new URLSearchParams(searchParams);
    next.set("page", String(nextPage));
    setSearchParams(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleToggleSave(room) {
    if (!user) {
      navigate("/login", { state: { from: location } });
      return;
    }

    setActionError("");
    setSavingRoomId(room.id);
    try {
      if (room.is_saved) {
        await unsaveRoom(room.id);
      } else {
        await saveRoom(room.id);
      }
      setRooms((prev) =>
        prev.map((item) =>
          item.id === room.id ? { ...item, is_saved: !room.is_saved } : item
        )
      );
    } catch (err) {
      setActionError(err.message || "Unable to update saved status.");
    } finally {
      setSavingRoomId(null);
    }
  }

  return (
    <section className="py-10 sm:py-12">
      <Container>
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-accent">
            Kathmandu Valley Directory
          </p>
          <h1 className="display mt-1.5 text-3xl sm:text-4xl font-bold text-ink">
            Browse Verified Rooms
          </h1>
          <p className="mt-2 text-sm text-ink-secondary">
            Filter by neighborhood, rent budget, water schedule, and essential
            amenities.
          </p>
        </div>

        <RoomFilters
          searchValue={searchInput}
          filters={filters}
          activeCount={activeCount}
          onSearchChange={setSearchInput}
          onFilterChange={handleFilterChange}
          onClearFilters={handleClearFilters}
        />

        <div className="mt-6 flex items-center justify-between gap-4">
          <p className="text-sm font-medium text-ink-secondary">
            {loading ? "Searching rooms..." : `${pagination.total} rooms found`}
          </p>
        </div>

        {actionError && (
          <div className="mt-4">
            <Alert type="error">{actionError}</Alert>
          </div>
        )}

        <div className="mt-6">
          {loading ? (
            <Loader text="Loading available rooms..." />
          ) : error ? (
            <Alert type="error" title="Could not load rooms">
              {error}
            </Alert>
          ) : rooms.length === 0 ? (
            <EmptyState
              title="No matching rooms found"
              description="Try widening your rent range or clearing one or more area and amenity filters."
              action={
                <Button variant="primary" size="md" onClick={handleClearFilters}>
                  Clear Filters
                </Button>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {rooms.map((room) => (
                  <RoomCard
                    key={room.id}
                    room={room}
                    onToggleSave={handleToggleSave}
                    saving={savingRoomId === room.id}
                  />
                ))}
              </div>

              {pagination.totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={pagination.page <= 1}
                    onClick={() => handlePageChange(pagination.page - 1)}
                  >
                    Previous
                  </Button>
                  <span className="text-sm font-medium text-ink-secondary px-2">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() => handlePageChange(pagination.page + 1)}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </Container>
    </section>
  );
}
