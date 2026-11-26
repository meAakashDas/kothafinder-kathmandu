import AppError from "../utils/AppError.js";
import { validateRoom } from "../utils/validator.js";
import {
  findPublicRooms,
  findRoomById,
  findRoomsByOwner,
  createRoom as createRoomRecord,
  updateRoom as updateRoomRecord,
  updateRoomAvailability,
  deleteRoom as deleteRoomRecord,
} from "../models/roomModel.js";
import { getSavedRoomIds } from "../models/savedRoomModel.js";

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid room id", 400);
  }
  return id;
}

function parseBooleanQuery(value) {
  if (value === "true" || value === true) {
    return true;
  }
  if (value === "false" || value === false) {
    return false;
  }
  return undefined;
}

function parsePositiveInt(value, fallback, max) {
  if (value === undefined || value === null || String(value).trim() === "") {
    return fallback;
  }
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1) {
    return fallback;
  }
  return max ? Math.min(parsed, max) : parsed;
}

function parseOptionalRent(value) {
  if (value === undefined || value === null || String(value).trim() === "") {
    return undefined;
  }
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 0) {
    return undefined;
  }
  return parsed;
}

function buildRoomPayload(body) {
  const nearbyLandmark =
    typeof body.nearby_landmark === "string" ? body.nearby_landmark.trim() : "";
  const imageUrl =
    typeof body.image_url === "string" ? body.image_url.trim() : "";

  return {
    title: body.title.trim(),
    area: body.area.trim(),
    address: body.address.trim(),
    nearby_landmark: nearbyLandmark || null,
    room_type: body.room_type.trim(),
    monthly_rent: Math.round(Number(body.monthly_rent)),
    deposit: Math.round(Number(body.deposit)),
    estimated_utilities: Math.round(Number(body.estimated_utilities)),
    water_supply: body.water_supply.trim(),
    parking: body.parking.trim(),
    furnished: Boolean(body.furnished),
    wifi_available: Boolean(body.wifi_available ?? body.wifi),
    attached_bathroom: Boolean(body.attached_bathroom),
    kitchen_available: Boolean(body.kitchen_available ?? body.kitchen),
    description: body.description.trim(),
    image_url: imageUrl || null,
    is_available:
      typeof body.is_available === "boolean" ? body.is_available : undefined,
  };
}

export async function getPublicRooms(req, res) {
  const page = parsePositiveInt(req.query.page, 1);
  const limit = parsePositiveInt(req.query.limit, 9, 50);

  const filters = {
    search: req.query.search,
    area: req.query.area,
    roomType: req.query.roomType,
    minRent: parseOptionalRent(req.query.minRent),
    maxRent: parseOptionalRent(req.query.maxRent),
    waterSupply: req.query.waterSupply,
    parking: req.query.parking,
    furnished: parseBooleanQuery(req.query.furnished),
    wifi: parseBooleanQuery(req.query.wifi),
    attachedBathroom: parseBooleanQuery(req.query.attachedBathroom),
    kitchen: parseBooleanQuery(req.query.kitchen),
    sort: req.query.sort || "newest",
    page,
    limit,
  };

  const { rooms, total } = await findPublicRooms(filters);

  let savedSet = new Set();
  if (req.userId) {
    const savedIds = await getSavedRoomIds(req.userId);
    savedSet = new Set(savedIds);
  }

  const enrichedRooms = rooms.map((room) => ({
    ...room,
    is_saved: savedSet.has(room.id),
  }));

  res.status(200).json({
    rooms: enrichedRooms,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
}

export async function getMyRooms(req, res) {
  const rooms = await findRoomsByOwner(req.userId);
  res.status(200).json({ rooms });
}

export async function getRoomById(req, res) {
  const roomId = parseId(req.params.id);
  const room = await findRoomById(roomId);

  if (!room) {
    throw new AppError("Room not found", 404);
  }

  if (
    room.status !== "approved" &&
    req.userRole !== "admin" &&
    room.owner_id !== req.userId
  ) {
    throw new AppError("Room not found", 404);
  }

  let isSaved = false;
  if (req.userId) {
    const savedIds = await getSavedRoomIds(req.userId);
    isSaved = savedIds.includes(room.id);
  }

  const moveInBreakdown = {
    monthly_rent: room.monthly_rent,
    deposit: room.deposit,
    estimated_utilities: room.estimated_utilities,
    total_first_month:
      room.monthly_rent + room.deposit + room.estimated_utilities,
  };

  res.status(200).json({
    room: {
      ...room,
      is_saved: isSaved,
      move_in_breakdown: moveInBreakdown,
    },
  });
}

export async function createRoom(req, res) {
  const validationError = validateRoom(req.body);
  if (validationError) {
    throw new AppError(validationError, 400);
  }

  const payload = {
    ...buildRoomPayload(req.body),
    owner_id: req.userId,
  };

  const room = await createRoomRecord(payload);

  res.status(201).json({
    message: "Room submitted for admin review",
    room,
  });
}

export async function updateRoom(req, res) {
  const roomId = parseId(req.params.id);
  const existing = await findRoomById(roomId);

  if (!existing) {
    throw new AppError("Room not found", 404);
  }

  if (existing.owner_id !== req.userId && req.userRole !== "admin") {
    throw new AppError("You do not have permission to update this room", 403);
  }

  const validationError = validateRoom(req.body);
  if (validationError) {
    throw new AppError(validationError, 400);
  }

  const room = await updateRoomRecord(roomId, buildRoomPayload(req.body));

  res.status(200).json({
    message: "Room updated successfully",
    room,
  });
}

export async function toggleRoomAvailability(req, res) {
  const roomId = parseId(req.params.id);
  const existing = await findRoomById(roomId);

  if (!existing) {
    throw new AppError("Room not found", 404);
  }

  if (existing.owner_id !== req.userId && req.userRole !== "admin") {
    throw new AppError("You do not have permission to update this room", 403);
  }

  if (typeof req.body?.is_available !== "boolean") {
    throw new AppError("is_available must be a boolean", 400);
  }

  const room = await updateRoomAvailability(roomId, req.body.is_available);

  res.status(200).json({
    message: "Room availability updated",
    room,
  });
}

export async function deleteRoom(req, res) {
  const roomId = parseId(req.params.id);
  const existing = await findRoomById(roomId);

  if (!existing) {
    throw new AppError("Room not found", 404);
  }

  if (existing.owner_id !== req.userId && req.userRole !== "admin") {
    throw new AppError("You do not have permission to delete this room", 403);
  }

  const room = await deleteRoomRecord(roomId);

  res.status(200).json({
    message: "Room deleted successfully",
    room,
  });
}
