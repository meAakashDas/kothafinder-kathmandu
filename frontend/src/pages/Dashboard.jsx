import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";
import { getSavedRooms } from "../api/saved.js";
import { getSentInquiries, getReceivedInquiries } from "../api/inquiry.js";
import { getMyRooms } from "../api/room.js";
import { getAdminStats } from "../api/admin.js";
import { formatDate, formatNPR } from "../utils/formatters.js";
import Container from "../components/layout/Container.jsx";
import Card from "../components/ui/Card.jsx";
import Badge from "../components/ui/Badge.jsx";
import Button from "../components/ui/Button.jsx";
import Loader from "../components/ui/Loader.jsx";
import Alert from "../components/ui/Alert.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";

const INQUIRY_STATUS_VARIANT = {
  pending: "warning",
  accepted: "success",
  declined: "danger",
};

export default function Dashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [warning, setWarning] = useState("");
  const [metrics, setMetrics] = useState(null);

  useEffect(() => {
    if (!user) {
      return undefined;
    }

    let active = true;

    async function loadDashboard() {
      setLoading(true);
      setWarning("");

      if (user.role === "seeker") {
        const [savedResult, inquiriesResult] = await Promise.allSettled([
          getSavedRooms(),
          getSentInquiries(),
        ]);

        if (!active) return;

        const savedRooms =
          savedResult.status === "fulfilled" &&
          Array.isArray(savedResult.value?.rooms)
            ? savedResult.value.rooms
            : [];
        const inquiries =
          inquiriesResult.status === "fulfilled" &&
          Array.isArray(inquiriesResult.value?.inquiries)
            ? inquiriesResult.value.inquiries
            : [];

        if (
          savedResult.status === "rejected" ||
          inquiriesResult.status === "rejected"
        ) {
          setWarning("Some dashboard metrics could not be loaded right now.");
        }

        const breakdown = inquiries.reduce(
          (acc, item) => {
            acc.total += 1;
            if (item.status === "pending") acc.pending += 1;
            else if (item.status === "accepted") acc.accepted += 1;
            else if (item.status === "declined") acc.declined += 1;
            return acc;
          },
          { total: 0, pending: 0, accepted: 0, declined: 0 }
        );

        setMetrics({
          savedCount: savedRooms.length,
          breakdown,
          recentInquiries: inquiries.slice(0, 3),
        });
      } else if (user.role === "owner") {
        const [roomsResult, receivedResult] = await Promise.allSettled([
          getMyRooms(),
          getReceivedInquiries(),
        ]);

        if (!active) return;

        const myRooms =
          roomsResult.status === "fulfilled" &&
          Array.isArray(roomsResult.value?.rooms)
            ? roomsResult.value.rooms
            : [];
        const received =
          receivedResult.status === "fulfilled" &&
          Array.isArray(receivedResult.value?.inquiries)
            ? receivedResult.value.inquiries
            : [];

        if (
          roomsResult.status === "rejected" ||
          receivedResult.status === "rejected"
        ) {
          setWarning("Some dashboard metrics could not be loaded right now.");
        }

        const roomCounts = myRooms.reduce(
          (acc, room) => {
            acc.total += 1;
            if (room.status === "approved") acc.approved += 1;
            else if (room.status === "pending") acc.pending += 1;
            else if (room.status === "rejected") acc.rejected += 1;
            return acc;
          },
          { total: 0, approved: 0, pending: 0, rejected: 0 }
        );

        const pendingInquiriesCount = received.filter(
          (item) => item.status === "pending"
        ).length;

        setMetrics({
          roomCounts,
          pendingInquiriesCount,
          recentRequests: received.slice(0, 3),
        });
      } else if (user.role === "admin") {
        const [statsResult] = await Promise.allSettled([getAdminStats()]);

        if (!active) return;

        if (statsResult.status === "rejected") {
          setWarning("Unable to load platform statistics right now.");
          setMetrics({ stats: null });
        } else {
          setMetrics({ stats: statsResult.value?.stats || null });
        }
      }

      if (active) {
        setLoading(false);
      }
    }

    loadDashboard();
    return () => {
      active = false;
    };
  }, [user]);

  return (
    <section className="py-10 sm:py-12">
      <Container className="space-y-8">
        <Card padding="lg" className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-accent">
              Account Overview
            </p>
            <h1 className="display mt-1 text-2xl sm:text-3xl font-bold text-ink">
              Welcome, {user?.name}
            </h1>
            <p className="mt-1 text-sm text-ink-secondary">{user?.email}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="info">{user?.role}</Badge>
            {user?.role === "owner" && (
              <Badge variant={user?.is_verified ? "verified" : "warning"}>
                {user?.is_verified ? "Verified Owner" : "Unverified Owner"}
              </Badge>
            )}
          </div>
        </Card>

        <Alert type="warning">{warning}</Alert>

        {loading ? (
          <Loader text="Loading your dashboard..." />
        ) : user?.role === "seeker" ? (
          <>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <Card padding="md">
                <p className="text-xs font-medium text-ink-muted">
                  Saved Rooms
                </p>
                <p className="mt-1 text-2xl font-bold text-ink">
                  {metrics?.savedCount ?? 0}
                </p>
              </Card>
              <Card padding="md">
                <p className="text-xs font-medium text-ink-muted">
                  Sent Inquiries
                </p>
                <p className="mt-1 text-2xl font-bold text-ink">
                  {metrics?.breakdown?.total ?? 0}
                </p>
              </Card>
              <Card padding="md">
                <p className="text-xs font-medium text-ink-muted">Pending</p>
                <p className="mt-1 text-2xl font-bold text-ink">
                  {metrics?.breakdown?.pending ?? 0}
                </p>
              </Card>
              <Card padding="md">
                <p className="text-xs font-medium text-ink-muted">Accepted</p>
                <p className="mt-1 text-2xl font-bold text-ink">
                  {metrics?.breakdown?.accepted ?? 0}
                </p>
              </Card>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link to="/rooms">
                <Button variant="primary" size="md">
                  Browse Rooms
                </Button>
              </Link>
              <Link to="/saved">
                <Button variant="outline" size="md">
                  Saved Rooms
                </Button>
              </Link>
              <Link to="/inquiries">
                <Button variant="outline" size="md">
                  My Inquiries
                </Button>
              </Link>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-ink">
                  Recent Viewing Requests
                </h2>
                <Link
                  to="/inquiries"
                  className="text-sm font-medium text-accent hover:underline"
                >
                  View all &rarr;
                </Link>
              </div>

              {metrics?.recentInquiries?.length ? (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {metrics.recentInquiries.map((inq) => (
                    <Card key={inq.id} padding="md" className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <Badge
                          variant={
                            INQUIRY_STATUS_VARIANT[inq.status] || "default"
                          }
                        >
                          {inq.status}
                        </Badge>
                        <span className="text-xs text-ink-muted">
                          {formatDate(inq.created_at)}
                        </span>
                      </div>
                      <Link
                        to={`/rooms/${inq.room_id}`}
                        className="block text-sm font-semibold text-ink hover:text-accent line-clamp-1"
                      >
                        {inq.room_title}
                      </Link>
                      <p className="text-xs text-ink-muted">
                        {inq.room_area} &middot;{" "}
                        {formatNPR(inq.room_monthly_rent)}/mo
                      </p>
                      <p className="text-xs text-ink-secondary line-clamp-2">
                        {inq.message}
                      </p>
                    </Card>
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="No viewing requests sent yet"
                  description="Find an approved room in Kathmandu and send a direct visit request to the owner."
                  action={
                    <Link to="/rooms">
                      <Button variant="primary" size="sm">
                        Explore Rooms
                      </Button>
                    </Link>
                  }
                />
              )}
            </div>
          </>
        ) : user?.role === "owner" ? (
          <>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
              <Card padding="md">
                <p className="text-xs font-medium text-ink-muted">
                  Total Rooms
                </p>
                <p className="mt-1 text-2xl font-bold text-ink">
                  {metrics?.roomCounts?.total ?? 0}
                </p>
              </Card>
              <Card padding="md">
                <p className="text-xs font-medium text-ink-muted">Approved</p>
                <p className="mt-1 text-2xl font-bold text-ink">
                  {metrics?.roomCounts?.approved ?? 0}
                </p>
              </Card>
              <Card padding="md">
                <p className="text-xs font-medium text-ink-muted">Pending</p>
                <p className="mt-1 text-2xl font-bold text-ink">
                  {metrics?.roomCounts?.pending ?? 0}
                </p>
              </Card>
              <Card padding="md">
                <p className="text-xs font-medium text-ink-muted">Rejected</p>
                <p className="mt-1 text-2xl font-bold text-ink">
                  {metrics?.roomCounts?.rejected ?? 0}
                </p>
              </Card>
              <Card padding="md">
                <p className="text-xs font-medium text-ink-muted">
                  Pending Requests
                </p>
                <p className="mt-1 text-2xl font-bold text-ink">
                  {metrics?.pendingInquiriesCount ?? 0}
                </p>
              </Card>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link to="/owner/rooms">
                <Button variant="primary" size="md">
                  Manage My Rooms
                </Button>
              </Link>
              <Link to="/inquiries">
                <Button variant="outline" size="md">
                  Viewing Requests
                </Button>
              </Link>
              <Link to="/rooms">
                <Button variant="outline" size="md">
                  Browse Public Listings
                </Button>
              </Link>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-ink">
                  Recent Incoming Requests
                </h2>
                <Link
                  to="/inquiries"
                  className="text-sm font-medium text-accent hover:underline"
                >
                  View all &rarr;
                </Link>
              </div>

              {metrics?.recentRequests?.length ? (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {metrics.recentRequests.map((reqItem) => (
                    <Card key={reqItem.id} padding="md" className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <Badge
                          variant={
                            INQUIRY_STATUS_VARIANT[reqItem.status] || "default"
                          }
                        >
                          {reqItem.status}
                        </Badge>
                        <span className="text-xs text-ink-muted">
                          {formatDate(reqItem.created_at)}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-ink line-clamp-1">
                        {reqItem.room_title}
                      </p>
                      <p className="text-xs text-ink-muted">
                        From: {reqItem.seeker_name}
                      </p>
                      <p className="text-xs text-ink-secondary line-clamp-2">
                        {reqItem.message}
                      </p>
                    </Card>
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="No incoming viewing requests yet"
                  description="Approved listings will receive viewing inquiries from seekers here."
                  action={
                    <Link to="/owner/rooms">
                      <Button variant="primary" size="sm">
                        View My Listings
                      </Button>
                    </Link>
                  }
                />
              )}
            </div>
          </>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
              <Card padding="md">
                <p className="text-xs font-medium text-ink-muted">
                  Total Users
                </p>
                <p className="mt-1 text-2xl font-bold text-ink">
                  {metrics?.stats?.users?.total ?? 0}
                </p>
              </Card>
              <Card padding="md">
                <p className="text-xs font-medium text-ink-muted">
                  Total Rooms
                </p>
                <p className="mt-1 text-2xl font-bold text-ink">
                  {metrics?.stats?.rooms?.total ?? 0}
                </p>
              </Card>
              <Card padding="md">
                <p className="text-xs font-medium text-ink-muted">
                  Pending Moderation
                </p>
                <p className="mt-1 text-2xl font-bold text-ink">
                  {metrics?.stats?.rooms?.pending ?? 0}
                </p>
              </Card>
              <Card padding="md">
                <p className="text-xs font-medium text-ink-muted">
                  Approved Rooms
                </p>
                <p className="mt-1 text-2xl font-bold text-ink">
                  {metrics?.stats?.rooms?.approved ?? 0}
                </p>
              </Card>
              <Card padding="md">
                <p className="text-xs font-medium text-ink-muted">
                  Total Inquiries
                </p>
                <p className="mt-1 text-2xl font-bold text-ink">
                  {metrics?.stats?.inquiries ?? 0}
                </p>
              </Card>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link to="/admin">
                <Button variant="primary" size="md">
                  Open Admin Panel
                </Button>
              </Link>
              <Link to="/owner/rooms">
                <Button variant="outline" size="md">
                  Manage Rooms
                </Button>
              </Link>
              <Link to="/rooms">
                <Button variant="outline" size="md">
                  Browse Public Listings
                </Button>
              </Link>
            </div>
          </>
        )}
      </Container>
    </section>
  );
}
