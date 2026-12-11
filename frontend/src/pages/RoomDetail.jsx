import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { getRoomById } from "../api/room.js";
import { saveRoom, unsaveRoom } from "../api/saved.js";
import useAuth from "../hooks/useAuth.js";
import { formatNPR } from "../utils/formatters.js";
import Container from "../components/layout/Container.jsx";
import Card from "../components/ui/Card.jsx";
import Badge from "../components/ui/Badge.jsx";
import Button from "../components/ui/Button.jsx";
import Alert from "../components/ui/Alert.jsx";
import Loader from "../components/ui/Loader.jsx";
import MoveInCalculator from "../components/rooms/MoveInCalculator.jsx";
import InquiryForm from "../components/rooms/InquiryForm.jsx";

const FALLBACK_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 750'%3E%3Crect width='1200' height='750' fill='%23f0f1f4'/%3E%3Cpath d='M360 480l240-210 240 210v180H360V480z' fill='%23d8dce3'/%3E%3Crect x='540' y='520' width='120' height='140' rx='10' fill='%230f766e' fill-opacity='0.25'/%3E%3C/svg%3E";

export default function RoomDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadRoom() {
      setLoading(true);
      setNotFound(false);
      setError("");

      if (!id || !/^\d+$/.test(id) || Number(id) < 1) {
        if (active) {
          setNotFound(true);
          setRoom(null);
          setLoading(false);
        }
        return;
      }

      try {
        const data = await getRoomById(id);
        if (active) {
          if (!data?.room) {
            setNotFound(true);
            setRoom(null);
          } else {
            setRoom(data.room);
          }
        }
      } catch (err) {
        if (active) {
          if (err.status === 404 || err.status === 400) {
            setNotFound(true);
          } else {
            setError(err.message || "Unable to load room details.");
          }
          setRoom(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadRoom();
    return () => {
      active = false;
    };
  }, [id, user?.id]);

  async function handleToggleSave() {
    if (!room) {
      return;
    }
    if (!user) {
      navigate("/login", { state: { from: location } });
      return;
    }

    setSaveError("");
    setSaving(true);
    try {
      if (room.is_saved) {
        await unsaveRoom(room.id);
      } else {
        await saveRoom(room.id);
      }
      setRoom((prev) =>
        prev ? { ...prev, is_saved: !prev.is_saved } : prev
      );
    } catch (err) {
      setSaveError(err.message || "Unable to update saved status.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <Container className="py-12">
        <Loader fullScreen text="Loading room details..." />
      </Container>
    );
  }

  if (notFound) {
    return (
      <section className="py-20">
        <Container>
          <Card className="mx-auto max-w-lg text-center" padding="lg" elevated>
            <p className="text-xs font-semibold uppercase tracking-wider text-accent">
              404 Room Not Found
            </p>
            <h1 className="display mt-2 text-2xl sm:text-3xl font-bold text-ink">
              This room listing is unavailable
            </h1>
            <p className="mt-3 text-sm text-ink-secondary leading-relaxed">
              The listing may have been removed, is pending moderator approval,
              or the link ID is invalid.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link to="/rooms">
                <Button variant="primary" size="md">
                  Browse Rooms
                </Button>
              </Link>
              <Link to="/">
                <Button variant="outline" size="md">
                  Back to Home
                </Button>
              </Link>
            </div>
          </Card>
        </Container>
      </section>
    );
  }

  if (error || !room) {
    return (
      <section className="py-12">
        <Container>
          <div className="max-w-xl mx-auto space-y-4">
            <Alert type="error" title="Could not load room">
              {error || "Unexpected error loading room."}
            </Alert>
            <Link to="/rooms">
              <Button variant="outline" size="sm">
                &larr; Back to Rooms
              </Button>
            </Link>
          </div>
        </Container>
      </section>
    );
  }

  const breakdown = room.move_in_breakdown || {
    monthly_rent: room.monthly_rent,
    deposit: room.deposit,
    estimated_utilities: room.estimated_utilities,
  };

  const specs = [
    { label: "Water Supply", value: room.water_supply },
    { label: "Parking", value: room.parking },
    { label: "Furnished", value: room.furnished ? "Yes" : "No" },
    { label: "Wi-Fi", value: room.wifi_available ? "Available" : "Not Included" },
    {
      label: "Attached Bathroom",
      value: room.attached_bathroom ? "Yes" : "Shared",
    },
    {
      label: "Kitchen",
      value: room.kitchen_available ? "Available" : "Not Included",
    },
  ];

  return (
    <section className="py-8 sm:py-12">
      <Container>
        <div className="mb-6">
          <Link
            to="/rooms"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-secondary hover:text-ink transition-colors"
          >
            <span aria-hidden="true">&larr;</span>
            <span>Back to Rooms</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 xl:col-span-8 space-y-6">
            <div className="overflow-hidden rounded-2xl border border-border bg-surface-muted shadow-sm aspect-[16/10]">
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

            {room.status !== "approved" && (
              <Alert
                type={room.status === "rejected" ? "error" : "warning"}
                title={
                  room.status === "rejected"
                    ? "Listing Rejected by Moderator"
                    : "Pending Admin Moderation"
                }
              >
                <p>
                  {room.status === "rejected"
                    ? "This listing is hidden from public search until updated and resubmitted."
                    : "This listing is visible only to you and moderators until approved."}
                </p>
                {room.admin_note && (
                  <p className="mt-1.5 font-medium">
                    Moderator note: {room.admin_note}
                  </p>
                )}
              </Alert>
            )}

            <Card padding="lg" className="space-y-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="info">{room.room_type}</Badge>
                    <Badge variant="default">{room.area}</Badge>
                    {!room.is_available && (
                      <Badge variant="warning">Currently Unavailable</Badge>
                    )}
                  </div>
                  <h1 className="display mt-3 text-2xl sm:text-3xl font-bold text-ink">
                    {room.title}
                  </h1>
                  <p className="mt-2 text-sm text-ink-secondary">
                    {room.address}
                  </p>
                  {room.nearby_landmark && (
                    <p className="mt-1 text-xs font-medium text-accent">
                      Landmark: {room.nearby_landmark}
                    </p>
                  )}
                </div>

                <div className="flex flex-col items-start sm:items-end gap-2.5 shrink-0">
                  <div className="sm:text-right">
                    <span className="text-2xl font-bold text-ink">
                      {formatNPR(room.monthly_rent)}
                    </span>
                    <span className="text-sm text-ink-muted"> / month</span>
                  </div>
                  {room.status === "approved" && (
                    <Button
                      variant={room.is_saved ? "secondary" : "outline"}
                      size="sm"
                      onClick={handleToggleSave}
                      loading={saving}
                      aria-pressed={Boolean(room.is_saved)}
                    >
                      {room.is_saved ? "Saved" : "Save Room"}
                    </Button>
                  )}
                </div>
              </div>

              {saveError && <Alert type="error">{saveError}</Alert>}

              <div className="border-t border-border pt-5">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-ink-muted">
                  Kathmandu Specifications
                </h2>
                <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {specs.map((spec) => (
                    <div
                      key={spec.label}
                      className="rounded-xl bg-surface-muted border border-border px-3.5 py-3"
                    >
                      <p className="text-xs text-ink-muted">{spec.label}</p>
                      <p className="mt-0.5 text-sm font-semibold text-ink">
                        {spec.value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-border pt-5">
                <h2 className="text-base font-semibold text-ink">
                  Description
                </h2>
                <p className="mt-2 text-sm text-ink-secondary leading-relaxed whitespace-pre-line">
                  {room.description}
                </p>
              </div>
            </Card>
          </div>

          <div className="lg:col-span-5 xl:col-span-4 space-y-6 lg:sticky lg:top-24 self-start">
            <Card padding="md" className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-ink">
                  Property Owner
                </h2>
                {room.owner_verified && (
                  <Badge variant="verified">Verified Owner</Badge>
                )}
              </div>
              <div>
                <p className="text-sm font-medium text-ink">
                  {room.owner_name}
                </p>
                {user ? (
                  <p className="mt-1 text-sm text-ink-secondary">
                    Phone:{" "}
                    <span className="font-medium text-ink">
                      {room.owner_phone || "Not provided"}
                    </span>
                  </p>
                ) : (
                  <p className="mt-1 text-xs text-ink-muted">
                    <Link
                      to="/login"
                      state={{ from: location }}
                      className="font-semibold text-accent hover:underline"
                    >
                      Sign in
                    </Link>{" "}
                    to view contact
                  </p>
                )}
              </div>
            </Card>

            <MoveInCalculator
              monthlyRent={breakdown.monthly_rent}
              deposit={breakdown.deposit}
              estimatedUtilities={breakdown.estimated_utilities}
            />

            <InquiryForm
              roomId={room.id}
              ownerId={room.owner_id}
              isAvailable={room.is_available}
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
