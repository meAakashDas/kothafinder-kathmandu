import { Link } from "react-router-dom";
import { formatNPR } from "../../utils/formatters.js";
import Card from "../ui/Card.jsx";
import Badge from "../ui/Badge.jsx";
import Button from "../ui/Button.jsx";

const FALLBACK_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 600'%3E%3Crect width='800' height='600' fill='%23f0f1f4'/%3E%3Cpath d='M240 380l160-140 160 140v120H240V380z' fill='%23d8dce3'/%3E%3Crect x='360' y='405' width='80' height='95' rx='8' fill='%230f766e' fill-opacity='0.25'/%3E%3C/svg%3E";

export function RoomCard({ room, onToggleSave, saving = false }) {
  const isSaved = Boolean(room.is_saved);

  return (
    <Card
      padding="none"
      className="h-full overflow-hidden flex flex-col transition-shadow duration-200 hover:shadow-md"
    >
      <div className="relative aspect-[4/3] w-full bg-surface-muted overflow-hidden">
        <img
          src={room.image_url || FALLBACK_IMAGE}
          alt={room.title}
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = FALLBACK_IMAGE;
          }}
          className="h-full w-full object-cover"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {room.owner_verified && (
            <Badge variant="verified">Verified Owner</Badge>
          )}
          <Badge variant="info">{room.room_type}</Badge>
        </div>
        <div className="absolute bottom-3 left-3">
          <Badge variant="default" className="bg-surface/90 backdrop-blur-xs">
            {room.area}
          </Badge>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <Link
            to={`/rooms/${room.id}`}
            className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 rounded-md"
          >
            <h3 className="text-base font-semibold text-ink hover:text-accent transition-colors line-clamp-2">
              {room.title}
            </h3>
          </Link>

          {room.nearby_landmark && (
            <p className="mt-1 text-xs text-ink-muted line-clamp-1">
              {room.nearby_landmark}
            </p>
          )}

          <p className="mt-3 text-lg font-bold text-ink">
            {formatNPR(room.monthly_rent)}
            <span className="text-xs font-normal text-ink-muted">/mo</span>
          </p>

          <div className="mt-3 flex flex-wrap gap-1.5">
            <Badge variant="default">Water: {room.water_supply}</Badge>
            {room.parking && room.parking !== "None" && (
              <Badge variant="default">Parking: {room.parking}</Badge>
            )}
            {room.wifi_available && <Badge variant="default">Wi-Fi</Badge>}
            {room.furnished && <Badge variant="default">Furnished</Badge>}
            {room.attached_bathroom && (
              <Badge variant="default">Attached Bath</Badge>
            )}
          </div>
        </div>

        <div className="pt-3 border-t border-border flex items-center gap-2.5">
          <Link to={`/rooms/${room.id}`} className="flex-1">
            <Button variant="primary" size="sm" fullWidth>
              View Details
            </Button>
          </Link>
          <Button
            variant={isSaved ? "secondary" : "outline"}
            size="sm"
            onClick={() => onToggleSave?.(room)}
            disabled={saving}
            loading={saving}
            aria-pressed={isSaved}
          >
            {isSaved ? "Saved" : "Save"}
          </Button>
        </div>
      </div>
    </Card>
  );
}

export default RoomCard;
