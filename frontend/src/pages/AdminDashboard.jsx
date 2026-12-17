import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  getAdminStats,
  getAdminRooms,
  moderateRoom,
  getAdminUsers,
  toggleUserVerification,
} from "../api/admin.js";
import { deleteRoom } from "../api/room.js";
import useDebounce from "../hooks/useDebounce.js";
import { formatDate, formatNPR } from "../utils/formatters.js";
import Container from "../components/layout/Container.jsx";
import Card from "../components/ui/Card.jsx";
import Badge from "../components/ui/Badge.jsx";
import Button from "../components/ui/Button.jsx";
import Input from "../components/ui/Input.jsx";
import Alert from "../components/ui/Alert.jsx";
import Loader from "../components/ui/Loader.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import ConfirmModal from "../components/ui/ConfirmModal.jsx";

const ROOM_FILTER_PILLS = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
];

const ROOM_STATUS_BADGE = {
  approved: { variant: "success", label: "Approved" },
  pending: { variant: "warning", label: "Pending" },
  rejected: { variant: "danger", label: "Rejected" },
};

const ROLE_BADGE_VARIANT = {
  admin: "info",
  owner: "default",
  seeker: "default",
};

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("rooms");

  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);

  const [roomStatusFilter, setRoomStatusFilter] = useState(null);
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebounce(searchInput, 300);

  const [rooms, setRooms] = useState([]);
  const [roomsLoading, setRoomsLoading] = useState(true);
  const [adminNotes, setAdminNotes] = useState({});
  const [busyRoomId, setBusyRoomId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [verifyingUserId, setVerifyingUserId] = useState(null);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const fetchStats = useCallback(async () => {
    const data = await getAdminStats();
    return data?.stats || null;
  }, []);

  const fetchRooms = useCallback(async (statusValue, searchValue) => {
    const data = await getAdminRooms({
      status: statusValue && statusValue !== "all" ? statusValue : undefined,
      search: searchValue?.trim() || undefined,
    });
    return Array.isArray(data?.rooms) ? data.rooms : [];
  }, []);

  useEffect(() => {
    let active = true;

    async function initAdmin() {
      setStatsLoading(true);
      setUsersLoading(true);
      try {
        const [statsResult, usersResult] = await Promise.allSettled([
          fetchStats(),
          getAdminUsers(),
        ]);

        if (!active) return;

        if (statsResult.status === "fulfilled") {
          const nextStats = statsResult.value;
          setStats(nextStats);
          setRoomStatusFilter(
            (nextStats?.rooms?.pending ?? 0) > 0 ? "pending" : "all"
          );
        } else {
          setError(
            statsResult.reason?.message || "Failed to load admin statistics."
          );
          setRoomStatusFilter("all");
        }

        if (usersResult.status === "fulfilled") {
          setUsers(
            Array.isArray(usersResult.value?.users)
              ? usersResult.value.users
              : []
          );
        }
      } finally {
        if (active) {
          setStatsLoading(false);
          setUsersLoading(false);
        }
      }
    }

    initAdmin();
    return () => {
      active = false;
    };
  }, [fetchStats]);

  useEffect(() => {
    if (roomStatusFilter === null) {
      return undefined;
    }

    let active = true;

    async function loadRooms() {
      setRoomsLoading(true);
      try {
        const list = await fetchRooms(roomStatusFilter, debouncedSearch);
        if (active) {
          setRooms(list);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Failed to load moderation queue.");
        }
      } finally {
        if (active) {
          setRoomsLoading(false);
        }
      }
    }

    loadRooms();
    return () => {
      active = false;
    };
  }, [roomStatusFilter, debouncedSearch, fetchRooms]);

  async function refreshModerationView() {
    const [nextStats, nextRooms] = await Promise.all([
      fetchStats(),
      fetchRooms(roomStatusFilter || "all", debouncedSearch),
    ]);
    setStats(nextStats);
    setRooms(nextRooms);
  }

  async function handleModerate(roomId, status) {
    setBusyRoomId(roomId);
    setError("");
    setNotice("");
    try {
      const note = adminNotes[roomId];
      await moderateRoom(roomId, {
        status,
        admin_note: typeof note === "string" ? note.trim() : undefined,
      });
      await refreshModerationView();
      setNotice(
        status === "approved"
          ? "Room approved and published."
          : "Room rejected with moderator note."
      );
    } catch (err) {
      setError(err.message || "Unable to moderate room.");
    } finally {
      setBusyRoomId(null);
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
      setDeleteTarget(null);
      await refreshModerationView();
      setNotice("Room listing deleted.");
    } catch (err) {
      setError(err.message || "Unable to delete room.");
    } finally {
      setDeleting(false);
    }
  }

  async function handleToggleVerify(targetUser) {
    setVerifyingUserId(targetUser.id);
    setError("");
    setNotice("");
    try {
      const data = await toggleUserVerification(
        targetUser.id,
        !targetUser.is_verified
      );
      const updated = data?.user;
      if (updated) {
        setUsers((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );
      }
      setNotice(
        updated?.is_verified
          ? `${targetUser.name} is now verified.`
          : `Verification removed for ${targetUser.name}.`
      );
    } catch (err) {
      setError(err.message || "Unable to update verification.");
    } finally {
      setVerifyingUserId(null);
    }
  }

  return (
    <section className="py-10 sm:py-12">
      <Container className="space-y-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-accent">
            Moderator Console
          </p>
          <h1 className="display mt-1 text-3xl font-bold text-ink">
            Admin Dashboard
          </h1>
          <p className="mt-1.5 text-sm text-ink-secondary">
            Moderate room submissions, verify property owners, and monitor
            platform metrics.
          </p>
        </div>

        {statsLoading ? (
          <Loader text="Loading platform statistics..." />
        ) : (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            <Card padding="md">
              <p className="text-xs font-medium text-ink-muted">Total Users</p>
              <p className="mt-1 text-2xl font-bold text-ink">
                {stats?.users?.total ?? 0}
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                {stats?.users?.admin ?? 0} admin &middot;{" "}
                {stats?.users?.owner ?? 0} owners &middot;{" "}
                {stats?.users?.seeker ?? 0} seekers
              </p>
            </Card>

            <Card
              padding="md"
              className={
                (stats?.rooms?.pending ?? 0) > 0
                  ? "border-warning/40 bg-warning-soft/50"
                  : ""
              }
            >
              <p className="text-xs font-semibold text-warning">
                Pending Rooms
              </p>
              <p className="mt-1 text-2xl font-bold text-ink">
                {stats?.rooms?.pending ?? 0}
              </p>
              <p className="mt-1 text-xs text-ink-muted">Awaiting review</p>
            </Card>

            <Card padding="md">
              <p className="text-xs font-medium text-ink-muted">
                Approved Rooms
              </p>
              <p className="mt-1 text-2xl font-bold text-ink">
                {stats?.rooms?.approved ?? 0}
              </p>
              <p className="mt-1 text-xs text-ink-muted">Live on search</p>
            </Card>

            <Card padding="md">
              <p className="text-xs font-medium text-ink-muted">
                Rejected Rooms
              </p>
              <p className="mt-1 text-2xl font-bold text-ink">
                {stats?.rooms?.rejected ?? 0}
              </p>
              <p className="mt-1 text-xs text-ink-muted">Needs revision</p>
            </Card>

            <Card padding="md">
              <p className="text-xs font-medium text-ink-muted">
                Total Inquiries
              </p>
              <p className="mt-1 text-2xl font-bold text-ink">
                {stats?.inquiries ?? 0}
              </p>
              <p className="mt-1 text-xs text-ink-muted">Viewing requests</p>
            </Card>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
          <div className="inline-flex rounded-xl bg-surface p-1 border border-border shadow-sm">
            <button
              type="button"
              onClick={() => setActiveTab("rooms")}
              className={[
                "rounded-lg px-4 py-2 text-sm font-semibold transition-colors cursor-pointer",
                activeTab === "rooms"
                  ? "bg-accent text-white"
                  : "text-ink-secondary hover:text-ink",
              ].join(" ")}
            >
              Room Moderation
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("users")}
              className={[
                "rounded-lg px-4 py-2 text-sm font-semibold transition-colors cursor-pointer",
                activeTab === "users"
                  ? "bg-accent text-white"
                  : "text-ink-secondary hover:text-ink",
              ].join(" ")}
            >
              Users &amp; Verification
            </button>
          </div>
        </div>

        <Alert type="success">{notice}</Alert>
        <Alert type="error">{error}</Alert>

        {activeTab === "rooms" ? (
          <div className="space-y-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                {ROOM_FILTER_PILLS.map((pill) => {
                  const active = roomStatusFilter === pill.key;
                  return (
                    <button
                      key={pill.key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setRoomStatusFilter(pill.key)}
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

              <div className="w-full sm:w-72">
                <Input
                  id="admin-room-search"
                  type="search"
                  placeholder="Search title, area, or owner..."
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                />
              </div>
            </div>

            {roomsLoading ? (
              <Loader text="Loading listings..." />
            ) : rooms.length === 0 ? (
              <EmptyState
                title="No listings match this filter"
                description="Switch moderation status or clear your search query."
                action={
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setRoomStatusFilter("all");
                      setSearchInput("");
                    }}
                  >
                    Show All Rooms
                  </Button>
                }
              />
            ) : (
              <div className="space-y-4">
                {rooms.map((room) => {
                  const statusMeta =
                    ROOM_STATUS_BADGE[room.status] || ROOM_STATUS_BADGE.pending;
                  const isBusy = busyRoomId === room.id;
                  const noteValue =
                    adminNotes[room.id] !== undefined
                      ? adminNotes[room.id]
                      : room.admin_note || "";

                  return (
                    <Card key={room.id} padding="md" className="space-y-4">
                      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant={statusMeta.variant}>
                              {statusMeta.label}
                            </Badge>
                            <Badge variant="info">{room.room_type}</Badge>
                            {room.owner_verified && (
                              <Badge variant="verified">Verified Owner</Badge>
                            )}
                          </div>
                          <Link
                            to={`/rooms/${room.id}`}
                            className="inline-block text-base font-semibold text-ink hover:text-accent"
                          >
                            {room.title}
                          </Link>
                          <p className="text-sm text-ink-muted">
                            {room.area} &middot; {formatNPR(room.monthly_rent)}
                            /mo &middot; Water: {room.water_supply}
                          </p>
                          <p className="text-xs text-ink-secondary">
                            Owner: {room.owner_name} ({room.owner_email})
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <Link to={`/rooms/${room.id}`}>
                            <Button variant="outline" size="sm">
                              Inspect
                            </Button>
                          </Link>
                          <Button
                            variant="primary"
                            size="sm"
                            disabled={isBusy}
                            loading={isBusy}
                            onClick={() => handleModerate(room.id, "approved")}
                          >
                            Approve
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={isBusy}
                            onClick={() => handleModerate(room.id, "rejected")}
                          >
                            Reject
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            disabled={isBusy}
                            onClick={() => setDeleteTarget(room)}
                          >
                            Delete
                          </Button>
                        </div>
                      </div>

                      <Input
                        id={`admin-note-${room.id}`}
                        label="Admin Note (optional)"
                        placeholder="Add verification feedback or rejection reason..."
                        maxLength={500}
                        value={noteValue}
                        onChange={(event) =>
                          setAdminNotes((prev) => ({
                            ...prev,
                            [room.id]: event.target.value,
                          }))
                        }
                        disabled={isBusy}
                      />
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        ) : usersLoading ? (
          <Loader text="Loading users..." />
        ) : users.length === 0 ? (
          <EmptyState
            title="No users found"
            description="Registered accounts will appear here."
          />
        ) : (
          <Card padding="none" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-surface-muted border-b border-border text-xs uppercase tracking-wider text-ink-muted">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Name</th>
                    <th className="px-4 py-3 font-semibold">Email</th>
                    <th className="px-4 py-3 font-semibold">Phone</th>
                    <th className="px-4 py-3 font-semibold">Role</th>
                    <th className="px-4 py-3 font-semibold">Joined</th>
                    <th className="px-4 py-3 font-semibold">Verification</th>
                    <th className="px-4 py-3 font-semibold text-right">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {users.map((rowUser) => {
                    const isVerifying = verifyingUserId === rowUser.id;
                    return (
                      <tr key={rowUser.id} className="hover:bg-canvas/60">
                        <td className="px-4 py-3.5 font-medium text-ink whitespace-nowrap">
                          {rowUser.name}
                        </td>
                        <td className="px-4 py-3.5 text-ink-secondary whitespace-nowrap">
                          {rowUser.email}
                        </td>
                        <td className="px-4 py-3.5 text-ink-muted whitespace-nowrap">
                          {rowUser.phone || "-"}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <Badge
                            variant={
                              ROLE_BADGE_VARIANT[rowUser.role] || "default"
                            }
                          >
                            {rowUser.role}
                          </Badge>
                        </td>
                        <td className="px-4 py-3.5 text-ink-muted whitespace-nowrap">
                          {formatDate(rowUser.created_at)}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <Badge
                            variant={
                              rowUser.is_verified ? "verified" : "default"
                            }
                          >
                            {rowUser.is_verified ? "Verified" : "Unverified"}
                          </Badge>
                        </td>
                        <td className="px-4 py-3.5 text-right whitespace-nowrap">
                          {rowUser.role === "owner" ? (
                            <Button
                              variant={
                                rowUser.is_verified ? "outline" : "primary"
                              }
                              size="sm"
                              disabled={isVerifying}
                              loading={isVerifying}
                              onClick={() => handleToggleVerify(rowUser)}
                            >
                              {rowUser.is_verified
                                ? "Remove Verification"
                                : "Verify Owner"}
                            </Button>
                          ) : (
                            <span className="text-xs text-ink-muted">-</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </Container>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Room Listing"
        message={
          deleteTarget
            ? `Permanently delete "${deleteTarget.title}" by ${deleteTarget.owner_name}?`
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
