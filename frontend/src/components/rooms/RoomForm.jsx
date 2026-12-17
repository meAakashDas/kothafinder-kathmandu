import { useState } from "react";
import {
  KATHMANDU_AREAS,
  ROOM_TYPES,
  WATER_SUPPLY_OPTIONS,
  PARKING_OPTIONS,
} from "../../utils/constants.js";
import { formatNPR } from "../../utils/formatters.js";
import { validateRoomForm } from "../../utils/validators.js";
import Card from "../ui/Card.jsx";
import Input from "../ui/Input.jsx";
import Select from "../ui/Select.jsx";
import Textarea from "../ui/Textarea.jsx";
import Button from "../ui/Button.jsx";
import Alert from "../ui/Alert.jsx";

const AMENITY_CHECKBOXES = [
  { key: "furnished", label: "Furnished" },
  { key: "wifi_available", label: "Wi-Fi Available" },
  { key: "attached_bathroom", label: "Attached Bathroom" },
  { key: "kitchen_available", label: "Kitchen Available" },
];

function buildInitialState(initial) {
  return {
    title: initial?.title || "",
    area: initial?.area || "",
    address: initial?.address || "",
    nearby_landmark: initial?.nearby_landmark || "",
    room_type: initial?.room_type || "Single Room",
    monthly_rent:
      initial?.monthly_rent !== undefined && initial?.monthly_rent !== null
        ? String(initial.monthly_rent)
        : "",
    deposit:
      initial?.deposit !== undefined && initial?.deposit !== null
        ? String(initial.deposit)
        : "0",
    estimated_utilities:
      initial?.estimated_utilities !== undefined &&
      initial?.estimated_utilities !== null
        ? String(initial.estimated_utilities)
        : "0",
    water_supply: initial?.water_supply || "Scheduled",
    parking: initial?.parking || "None",
    image_url: initial?.image_url || "",
    description: initial?.description || "",
    furnished: Boolean(initial?.furnished),
    wifi_available: Boolean(initial?.wifi_available),
    attached_bathroom: Boolean(initial?.attached_bathroom),
    kitchen_available: Boolean(initial?.kitchen_available),
  };
}

export function RoomForm({
  initial = null,
  title = "Room Details",
  submitLabel = "Save Room",
  onSubmit,
  onCancel,
}) {
  const [form, setForm] = useState(() => buildInitialState(initial));
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [previewFailed, setPreviewFailed] = useState(false);

  const estimatedFirstMonth =
    (Number(form.monthly_rent) || 0) +
    (Number(form.deposit) || 0) +
    (Number(form.estimated_utilities) || 0);

  const trimmedImageUrl = form.image_url.trim();
  const canPreviewImage =
    !previewFailed && /^https?:\/\//i.test(trimmedImageUrl);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    if (name === "image_url") {
      setPreviewFailed(false);
    }
    if (error) {
      setError("");
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const payload = {
      title: form.title.trim(),
      area: form.area.trim(),
      address: form.address.trim(),
      nearby_landmark: form.nearby_landmark.trim(),
      room_type: form.room_type,
      monthly_rent: Number(form.monthly_rent),
      deposit: Number(form.deposit),
      estimated_utilities: Number(form.estimated_utilities),
      water_supply: form.water_supply,
      parking: form.parking,
      image_url: form.image_url.trim(),
      description: form.description.trim(),
      furnished: Boolean(form.furnished),
      wifi_available: Boolean(form.wifi_available),
      attached_bathroom: Boolean(form.attached_bathroom),
      kitchen_available: Boolean(form.kitchen_available),
    };

    const validationError = validateRoomForm(payload);
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      await onSubmit(payload);
    } catch (err) {
      setError(err.message || "Unable to save room listing.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card padding="lg" elevated className="space-y-6">
      <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
        <div>
          <h2 className="display text-xl sm:text-2xl font-bold text-ink">
            {title}
          </h2>
          <p className="mt-1 text-sm text-ink-secondary">
            Provide clear Kathmandu rent, utility, and amenity details for
            moderator verification.
          </p>
        </div>
        {onCancel && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onCancel}
            disabled={submitting}
          >
            Cancel
          </Button>
        )}
      </div>

      <Alert type="error">{error}</Alert>

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            id="room-title"
            name="title"
            label="Listing Title"
            placeholder="e.g. Bright 1BHK near Patan Dhoka"
            value={form.title}
            onChange={handleChange}
            disabled={submitting}
          />

          <Select
            id="room-area"
            name="area"
            label="Kathmandu Area"
            value={form.area}
            onChange={handleChange}
            options={KATHMANDU_AREAS}
            placeholder="Select area"
            disabled={submitting}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            id="room-address"
            name="address"
            label="Street / Ward Address"
            placeholder="e.g. Shankhamul Marg, Ward 31"
            value={form.address}
            onChange={handleChange}
            disabled={submitting}
          />

          <Input
            id="room-landmark"
            name="nearby_landmark"
            label="Nearby College or Landmark (optional)"
            placeholder="e.g. 5 min walk from Pulchowk Campus"
            value={form.nearby_landmark}
            onChange={handleChange}
            disabled={submitting}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Select
            id="room-type"
            name="room_type"
            label="Room Type"
            value={form.room_type}
            onChange={handleChange}
            options={ROOM_TYPES}
            disabled={submitting}
          />

          <Select
            id="room-water"
            name="water_supply"
            label="Water Supply"
            value={form.water_supply}
            onChange={handleChange}
            options={WATER_SUPPLY_OPTIONS}
            disabled={submitting}
          />

          <Select
            id="room-parking"
            name="parking"
            label="Parking"
            value={form.parking}
            onChange={handleChange}
            options={PARKING_OPTIONS}
            disabled={submitting}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input
            id="room-rent"
            name="monthly_rent"
            label="Monthly Rent (NPR)"
            type="number"
            min="1"
            placeholder="15000"
            value={form.monthly_rent}
            onChange={handleChange}
            disabled={submitting}
          />

          <Input
            id="room-deposit"
            name="deposit"
            label="Security Deposit (NPR)"
            type="number"
            min="0"
            placeholder="15000"
            value={form.deposit}
            onChange={handleChange}
            disabled={submitting}
          />

          <Input
            id="room-utilities"
            name="estimated_utilities"
            label="Estimated Utilities (NPR/mo)"
            type="number"
            min="0"
            placeholder="1500"
            value={form.estimated_utilities}
            onChange={handleChange}
            disabled={submitting}
          />
        </div>

        <div className="rounded-xl bg-accent-soft border border-accent/20 px-4 py-3 flex items-center justify-between">
          <span className="text-sm font-medium text-accent">
            Estimated First Month Total
          </span>
          <span className="text-base font-bold text-ink">
            {formatNPR(estimatedFirstMonth)}
          </span>
        </div>

        <div className="space-y-3">
          <Input
            id="room-image-url"
            name="image_url"
            label="Room Photo URL (optional)"
            type="url"
            placeholder="https://images.unsplash.com/..."
            value={form.image_url}
            onChange={handleChange}
            helperText="Provide a public http:// or https:// image URL"
            disabled={submitting}
          />

          {canPreviewImage && (
            <div className="w-48 overflow-hidden rounded-xl border border-border bg-surface-muted aspect-[4/3]">
              <img
                src={trimmedImageUrl}
                alt="Room preview"
                onError={() => setPreviewFailed(true)}
                className="h-full w-full object-cover"
              />
            </div>
          )}
        </div>

        <div className="space-y-2">
          <span className="block text-sm font-medium text-ink">Amenities</span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {AMENITY_CHECKBOXES.map((item) => (
              <label
                key={item.key}
                className="flex items-center gap-2 rounded-xl border border-border bg-surface-muted px-3 py-2.5 text-sm text-ink-secondary cursor-pointer select-none"
              >
                <input
                  type="checkbox"
                  name={item.key}
                  checked={form[item.key]}
                  onChange={handleChange}
                  disabled={submitting}
                  className="h-4 w-4 rounded border-border-strong text-accent focus:ring-accent"
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>
        </div>

        <Textarea
          id="room-description"
          name="description"
          label="Description"
          rows={4}
          placeholder="Describe room sunlight, floor level, water timings, rules, and nearby transit..."
          value={form.description}
          onChange={handleChange}
          helperText="15 to 1500 characters"
          disabled={submitting}
        />

        <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-border">
          {onCancel && (
            <Button
              variant="outline"
              size="md"
              onClick={onCancel}
              disabled={submitting}
            >
              Cancel
            </Button>
          )}
          <Button
            type="submit"
            variant="primary"
            size="md"
            loading={submitting}
          >
            {submitLabel}
          </Button>
        </div>
      </form>
    </Card>
  );
}

export default RoomForm;
