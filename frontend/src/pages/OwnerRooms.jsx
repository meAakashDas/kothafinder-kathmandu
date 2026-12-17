import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  getMyRooms,
  createRoom,
  updateRoom,
  toggleRoomAvailability,
  deleteRoom,
} from "../api/room.js";
import { formatNPR } from "../utils/formatters.js";
import Container from "../components/layout/Container.jsx";
import Card from "../components/ui/Card.jsx";
import Badge from "../components/ui/Badge.jsx";
import Button from "../components/ui/Button.jsx";
import Alert from "../components/ui/Alert.jsx";
import Loader from "../components/ui/Loader.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import ConfirmModal from "../components/ui/ConfirmModal.jsx";
import RoomForm from "../components/rooms/RoomForm.jsx";

const FALLBACK_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 450'%3E%3Crect width='600' height='450' fill='%23f0f1f4'/%3E%3Cpath d='M180 285l120-105 120 105v90H180v-90z' fill='%23d8dce3'/%3E%3C/svg%3E";

const STATUS_BADGE_MAP = {
  approved: { variant: "success", label: "Approved" },
  pending: { variant: "warning", label: "Pending Review" },
  rejected: { variant: "danger", label: "Rejected" },
};

const FILTER_PILLS = [
  { key: "all", label: "All" },
  { key: "approved", label: "Approved" },
  { key: "pending", label: "Pending" },
  { key: "rejected", label: "Rejected" },
];

export default function OwnerRooms() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [formOpen, setFormOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [togglingId, setTogglingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const formRef = useRef(null);

  useEffect(() => {
    let active = true;

    async function fetchMyRooms() {
      setLoading(true);
      setError("");
      try {
        const data = await getMyRooms();
        if (active) {
          setRooms(Array.isArray(data?.rooms) ? data.rooms : []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Failed to load your listings.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchMyRooms();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (formOpen) {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [formOpen, editingRoom?.id]);

  const stats = useMemo(() => {
    return rooms.reduce(
      (acc, room) => {
        acc.total += 1;
        if (room.status === "approved") acc.approved += 1;
        else if (room.status === "pending") acc.pending += 1;
        else if (room.status === "rejected") acc.rejected += 1;
        return acc;
      },
      { total: 0, approved: 0, pending: 0, rejected: 0 }
    );
  }, [rooms]);

  const filteredRooms = useMemo(() => {
    if (statusFilter === "all") {
      return rooms;
    }
    return rooms.filter((room) => room.status === statusFilter);
  }, [rooms, statusFilter]);

  function openCreateForm() {
    setEditingRoom(null);
    setFormOpen(true);
    setNotice("");
  }

  function openEditForm(room) {
    setEditingRoom(room);
    setFormOpen(true);
    setNotice("");
  }

  function closeForm() {
    setFormOpen(false);
    setEditingRoom(null);
  }

  async function handleFormSubmit(payload) {
    if (editingRoom) {
      const data = await updateRoom(editingRoom.id, payload);
      const updated = data?.room;
      if (updated) {
        setRooms((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );
      }
      setNotice(
        editingRoom.status === "rejected"
          ? "Room updated and resubmitted for admin review."
          : "Room updated successfully."
      );
    } else {
      const data = await createRoom(payload);
      if (data?.room) {
        setRooms((prev) => [data.room, ...prev]);
      }
      setNotice("Room submitted for admin review.");
    }
    closeForm();
  }

  async function handleToggleAvailability(room) {
    setTogglingId(room.id);
    setError("");
    setNotice("");
    try {
      const data = await toggleRoomAvailability(room.id, !room.is_available);
      const updated = data?.room;
      if (updated) {
        setRooms((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );
      }
      setNotice(
        updated?.is_available
          ? "Listing marked as available."
          : "Listing marked as occupied."
      );
    } catch (err) {
      setError(err.message || "Unable to update availability.");
    } finally {
      setTogglingId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) {
      return;
    }

    setDeleting(true);
    setError("");
    setNotice("");
    try {
      await deleteRoom(deleteTarget.id);
      setRooms((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      if (editingRoom?.id === deleteTarget.id) {
        closeForm();
      }
      setNotice("Room listing deleted.");
      setDeleteTarget(null);
    } catch (err) {
      setError(err.message || "Unable to delete room listing.");
    } finally {
      setDeleting(false);
    }
  }

  const kpiCards = [
    { label: "Total", value: stats.total },
    { label: "Approved", value: stats.approved },
    { label: "Pending", value: stats.pending },
    { label: "Rejected", value: stats.rejected },
  ];

  return (
    <section className="py-10 sm:py-12">
      <Container className="space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-accent">
              Owner Workspace
            </p>
            <h1 className="display mt-1 text-3xl font-bold text-ink">
              My Room Listings
            </h1>
            <p className="mt-1.5 text-sm text-ink-secondary">
              Publish rooms, monitor moderation status, and toggle occupancy.
            </p>
          </div>
          <Button variant="primary" size="md" onClick={openCreateForm}>
            Add New Room
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {kpiCards.map((item) => (
            <Card key={item.label} padding="md">
              <p className="text-xs font-medium text-ink-muted">{item.label}</p>
              <p className="mt-1 text-2xl font-bold text-ink">{item.value}</p>
            </Card>
          ))}
        </div>

        <Alert type="success">{notice}</Alert>
        <Alert type="error">{error}</Alert>

        {formOpen && (
          <div ref={formRef} className="scroll-mt-24">
            <RoomForm
              key={editingRoom?.id ?? "new"}
              initial={editingRoom}
              title={editingRoom ? "Edit Room Listing" : "Add New Room Listing"}
              submitLabel={editingRoom ? "Save Changes" : "Submit for Review"}
              onSubmit={handleFormSubmit}
              onCancel={closeForm}
            />
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          {FILTER_PILLS.map((pill) => {
            const active = statusFilter === pill.key;
            return (
              <button
                key={pill.key}
                type="button"
                aria-pressed={active}
                onClick={() => setStatusFilter(pill.key)}
                className={[
                  "tactile-press rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer",
                  active
                    ? "bg-accent text-white border-accent"
                    : "bg-surface text-ink-secondary border-border-strong hover:bg-surface-muted",
                ].join(" ")}
              >
                {pill.label}
              </button>
            );
          })}
        </div>

        {loading ? (
          <Loader text="Loading your listings..." />
        ) : filteredRooms.length === 0 ? (
          <EmptyState
            title={
              rooms.length === 0
                ? "No listings posted yet"
                : "No listings in this status"
            }
            description={
              rooms.length === 0
                ? "Add your first room listing to start receiving direct viewing requests from Kathmandu seekers."
                : "Switch status filter to view your other room listings."
            }
            action={
              rooms.length === 0 ? (
                <Button variant="primary" size="md" onClick={openCreateForm}>
                  Add New Room
                </Button>
              ) : (
                <Button
                  variant="outline"
                  size="md"
                  onClick={() => setStatusFilter("all")}
                >
                  Show All Listings
                </Button>
              )
            }
          />
        ) : (
          <div className="space-y-4">
            {filteredRooms.map((room) => {
              const statusMeta =
                STATUS_BADGE_MAP[room.status] || STATUS_BADGE_MAP.pending;

              return (
                <Card key={room.id} padding="md" className="space-y-4">
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="flex flex-col sm:flex-row gap-4 min-w-0">
                      <div className="w-full sm:w-40 aspect-[4/3] shrink-0 overflow-hidden rounded-xl bg-surface-muted border border-border">
                        <img
                          src={room.image_url || FALLBACK_IMAGE}
                          alt={room.title}
                          onError={(event) => {
                            event.currentTarget.onerror = null;
                            event.currentTarget.src = FALLBACK_IMAGE;
                          }}
                          className="h-full w-full object-cover"
                        />
                      </div>

                      <div className="min-w-0 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant={statusMeta.variant}>
                            {statusMeta.label}
                          </Badge>
                          <Badge
                            variant={room.is_available ? "info" : "default"}
                          >
                            {room.is_available ? "Available" : "Occupied"}
                          </Badge>
                          <Badge variant="default">{room.room_type}</Badge>
                        </div>

                        <h2 className="text-base font-semibold text-ink truncate">
                          {room.title}
                        </h2>
                        <p className="text-sm text-ink-muted">{room.area}</p>
                        <p className="text-base font-bold text-ink">
                          {formatNPR(room.monthly_rent)}
                          <span className="text-xs font-normal text-ink-muted">
                            /mo
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <Link to={`/rooms/${room.id}`}>
                        <Button variant="outline" size="sm">
                          View
                        </Button>
                      </Link>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openEditForm(room)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={togglingId === room.id}
                        loading={togglingId === room.id}
                        onClick={() => handleToggleAvailability(room)}
                      >
                        {room.is_available ? "Mark Occupied" : "Mark Available"}
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => setDeleteTarget(room)}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>

                  {room.status === "rejected" && (
                    <Alert type="warning" title="Moderator Feedback">
                      {room.admin_note ||
                        "Please review your listing details and resubmit for approval."}
                    </Alert>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </Container>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Room Listing"
        message={
          deleteTarget
            ? `Are you sure you want to permanently delete "${deleteTarget.title}"? This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete Room"
        variant="danger"
        loading={deleting}
        onCancel={() => {
          if (!deleting) {
            setDeleteTarget(null);
          }
        }}
        onConfirm={handleConfirmDelete}
      />
    </section>
  );
}
