import {
  ROOM_TYPES,
  WATER_SUPPLY_OPTIONS,
  PARKING_OPTIONS,
} from "./constants.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9+\-\s()]+$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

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

export function validateRegisterForm(values = {}) {
  const name = typeof values.name === "string" ? values.name.trim() : "";
  if (name.length < 2 || name.length > 100) {
    return "Name must be between 2 and 100 characters";
  }

  const email = typeof values.email === "string" ? values.email.trim() : "";
  if (!EMAIL_REGEX.test(email) || email.length > 255) {
    return "Please enter a valid email address";
  }

  const password = typeof values.password === "string" ? values.password : "";
  if (password.length < 8 || password.length > 72) {
    return "Password must be between 8 and 72 characters";
  }

  if (values.role !== undefined && values.role !== null && values.role !== "") {
    if (values.role !== "seeker" && values.role !== "owner") {
      return "Role must be either seeker or owner";
    }
  }

  if (
    values.phone !== undefined &&
    values.phone !== null &&
    String(values.phone).trim() !== ""
  ) {
    const phone = String(values.phone).trim();
    if (phone.length < 7 || phone.length > 20 || !PHONE_REGEX.test(phone)) {
      return "Phone number must be 7 to 20 valid characters";
    }
  }

  return null;
}

export function validateLoginForm(values = {}) {
  const email = typeof values.email === "string" ? values.email.trim() : "";
  if (!email) {
    return "Email is required";
  }

  const password = typeof values.password === "string" ? values.password : "";
  if (!password) {
    return "Password is required";
  }

  return null;
}

export function validateRoomForm(values = {}) {
  const title = typeof values.title === "string" ? values.title.trim() : "";
  if (title.length < 4 || title.length > 150) {
    return "Title must be between 4 and 150 characters";
  }

  const area = typeof values.area === "string" ? values.area.trim() : "";
  if (area.length < 2 || area.length > 80) {
    return "Area must be between 2 and 80 characters";
  }

  const address = typeof values.address === "string" ? values.address.trim() : "";
  if (address.length < 4 || address.length > 200) {
    return "Address must be between 4 and 200 characters";
  }

  if (values.nearby_landmark !== undefined && values.nearby_landmark !== null) {
    if (String(values.nearby_landmark).trim().length > 150) {
      return "Nearby landmark must not exceed 150 characters";
    }
  }

  if (!ROOM_TYPES.includes(values.room_type)) {
    return "Please select a valid room type";
  }

  const monthlyRent = parseFiniteNumber(values.monthly_rent);
  if (Number.isNaN(monthlyRent) || monthlyRent <= 0 || monthlyRent > 1000000) {
    return "Monthly rent must be a positive number up to 1,000,000";
  }

  const deposit = parseFiniteNumber(values.deposit);
  if (Number.isNaN(deposit) || deposit < 0 || deposit > 5000000) {
    return "Deposit must be between 0 and 5,000,000";
  }

  const estimatedUtilities = parseFiniteNumber(values.estimated_utilities);
  if (
    Number.isNaN(estimatedUtilities) ||
    estimatedUtilities < 0 ||
    estimatedUtilities > 500000
  ) {
    return "Estimated utilities must be between 0 and 500,000";
  }

  if (!WATER_SUPPLY_OPTIONS.includes(values.water_supply)) {
    return "Please select a valid water supply option";
  }

  if (!PARKING_OPTIONS.includes(values.parking)) {
    return "Please select a valid parking option";
  }

  const description =
    typeof values.description === "string" ? values.description.trim() : "";
  if (description.length < 15 || description.length > 1500) {
    return "Description must be between 15 and 1500 characters";
  }

  if (values.image_url !== undefined && values.image_url !== null) {
    const imageUrl = String(values.image_url).trim();
    if (imageUrl !== "" && !/^https?:\/\//i.test(imageUrl)) {
      return "Image URL must start with http:// or https://";
    }
  }

  return null;
}

export function validateInquiryForm(values = {}) {
  const message = typeof values.message === "string" ? values.message.trim() : "";
  if (message.length < 5 || message.length > 500) {
    return "Message must be between 5 and 500 characters";
  }

  if (
    values.preferred_visit_date !== undefined &&
    values.preferred_visit_date !== null &&
    String(values.preferred_visit_date).trim() !== ""
  ) {
    if (!isValidCalendarDate(String(values.preferred_visit_date).trim())) {
      return "Preferred visit date must be a valid YYYY-MM-DD date";
    }
  }

  return null;
}
