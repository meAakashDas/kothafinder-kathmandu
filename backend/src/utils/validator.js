const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9+\-\s()]+$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const ALLOWED_REGISTER_ROLES = ["seeker", "owner"];
const ROOM_TYPES = ["Single Room", "Shared Room", "1BHK", "2BHK", "Flat"];
const WATER_SUPPLY_OPTIONS = ["24/7", "Scheduled", "Tanker/Limited"];
const PARKING_OPTIONS = ["None", "Bike", "Car", "Bike & Car"];
const MODERATION_STATUSES = ["approved", "rejected"];
const AMENITY_FLAGS = [
  "wifi",
  "wifi_available",
  "attached_bathroom",
  "kitchen",
  "kitchen_available",
  "furnished",
  "balcony",
  "hot_water",
  "laundry",
  "cctv",
  "electricity_backup",
  "drinking_water",
  "terrace_access",
];

function isPlainObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function parseFiniteNumber(value) {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : NaN;
  }
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : NaN;
  }
  return NaN;
}

function isValidCalendarDate(dateString) {
  if (!DATE_REGEX.test(dateString)) {
    return false;
  }
  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function validateRegister(body) {
  if (!isPlainObject(body)) {
    return "Request body is required";
  }

  if (typeof body.name !== "string") {
    return "Name is required";
  }
  const name = body.name.trim();
  if (name.length < 2 || name.length > 100) {
    return "Name must be between 2 and 100 characters";
  }

  if (typeof body.email !== "string") {
    return "Email is required";
  }
  const email = body.email.trim();
  if (!EMAIL_REGEX.test(email) || email.length > 255) {
    return "Please provide a valid email address";
  }

  if (typeof body.password !== "string") {
    return "Password is required";
  }
  if (body.password.length < 8 || body.password.length > 72) {
    return "Password must be between 8 and 72 characters";
  }

  if (body.role !== undefined && body.role !== null && body.role !== "") {
    if (
      typeof body.role !== "string" ||
      !ALLOWED_REGISTER_ROLES.includes(body.role)
    ) {
      return "Role must be either seeker or owner";
    }
  }

  if (body.phone !== undefined && body.phone !== null && body.phone !== "") {
    if (typeof body.phone !== "string") {
      return "Phone must be a valid string";
    }
    const phone = body.phone.trim();
    if (phone.length < 7 || phone.length > 20 || !PHONE_REGEX.test(phone)) {
      return "Phone number must be 7 to 20 valid characters";
    }
  }

  return null;
}

export function validateLogin(body) {
  if (!isPlainObject(body)) {
    return "Request body is required";
  }

  if (typeof body.email !== "string" || body.email.trim().length === 0) {
    return "Email is required";
  }

  if (typeof body.password !== "string" || body.password.length === 0) {
    return "Password is required";
  }

  return null;
}

export function validateRoom(body) {
  if (!isPlainObject(body)) {
    return "Request body is required";
  }

  if (typeof body.title !== "string") {
    return "Title is required";
  }
  const title = body.title.trim();
  if (title.length < 4 || title.length > 150) {
    return "Title must be between 4 and 150 characters";
  }

  if (typeof body.area !== "string") {
    return "Area is required";
  }
  const area = body.area.trim();
  if (area.length < 2 || area.length > 80) {
    return "Area must be between 2 and 80 characters";
  }

  if (typeof body.address !== "string") {
    return "Address is required";
  }
  const address = body.address.trim();
  if (address.length < 4 || address.length > 200) {
    return "Address must be between 4 and 200 characters";
  }

  if (body.nearby_landmark !== undefined && body.nearby_landmark !== null) {
    if (typeof body.nearby_landmark !== "string") {
      return "Nearby landmark must be a string";
    }
    if (body.nearby_landmark.trim().length > 150) {
      return "Nearby landmark must not exceed 150 characters";
    }
  }

  if (
    typeof body.room_type !== "string" ||
    !ROOM_TYPES.includes(body.room_type)
  ) {
    return "Room type must be one of Single Room, Shared Room, 1BHK, 2BHK, or Flat";
  }

  const monthlyRent = parseFiniteNumber(body.monthly_rent);
  if (Number.isNaN(monthlyRent) || monthlyRent <= 0 || monthlyRent > 1000000) {
    return "Monthly rent must be a positive number up to 1000000";
  }

  const deposit = parseFiniteNumber(body.deposit);
  if (Number.isNaN(deposit) || deposit < 0 || deposit > 5000000) {
    return "Deposit must be a number between 0 and 5000000";
  }

  const estimatedUtilities = parseFiniteNumber(body.estimated_utilities);
  if (
    Number.isNaN(estimatedUtilities) ||
    estimatedUtilities < 0 ||
    estimatedUtilities > 500000
  ) {
    return "Estimated utilities must be a number between 0 and 500000";
  }

  if (
    typeof body.water_supply !== "string" ||
    !WATER_SUPPLY_OPTIONS.includes(body.water_supply)
  ) {
    return "Water supply must be 24/7, Scheduled, or Tanker/Limited";
  }

  if (
    typeof body.parking !== "string" ||
    !PARKING_OPTIONS.includes(body.parking)
  ) {
    return "Parking must be None, Bike, Car, or Bike & Car";
  }

  if (typeof body.description !== "string") {
    return "Description is required";
  }
  const description = body.description.trim();
  if (description.length < 15 || description.length > 1500) {
    return "Description must be between 15 and 1500 characters";
  }

  if (body.image_url !== undefined && body.image_url !== null) {
    if (typeof body.image_url !== "string") {
      return "Image URL must be a string";
    }
    const imageUrl = body.image_url.trim();
    if (imageUrl !== "" && !/^https?:\/\//i.test(imageUrl)) {
      return "Image URL must start with http:// or https://";
    }
  }

  for (const flag of AMENITY_FLAGS) {
    if (body[flag] !== undefined && typeof body[flag] !== "boolean") {
      return `${flag} must be a boolean`;
    }
  }

  return null;
}

export function validateInquiry(body) {
  if (!isPlainObject(body)) {
    return "Request body is required";
  }

  if (typeof body.message !== "string") {
    return "Inquiry message is required";
  }
  const message = body.message.trim();
  if (message.length < 5 || message.length > 500) {
    return "Inquiry message must be between 5 and 500 characters";
  }

  if (
    body.preferred_visit_date !== undefined &&
    body.preferred_visit_date !== null &&
    body.preferred_visit_date !== ""
  ) {
    if (
      typeof body.preferred_visit_date !== "string" ||
      !isValidCalendarDate(body.preferred_visit_date.trim())
    ) {
      return "Preferred visit date must be a valid YYYY-MM-DD date";
    }
  }

  return null;
}

export function validateModeration(body) {
  if (!isPlainObject(body)) {
    return "Request body is required";
  }

  if (
    typeof body.status !== "string" ||
    !MODERATION_STATUSES.includes(body.status)
  ) {
    return "Moderation status must be approved or rejected";
  }

  if (body.admin_note !== undefined && body.admin_note !== null) {
    if (typeof body.admin_note !== "string") {
      return "Admin note must be a string";
    }
    if (body.admin_note.trim().length > 500) {
      return "Admin note must not exceed 500 characters";
    }
  }

  return null;
}
