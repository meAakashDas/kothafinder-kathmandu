import AppError from "../utils/AppError.js";
import { validateModeration } from "../utils/validator.js";
import {
  findAllUsers,
  updateVerification,
  countUsersByRole,
} from "../models/userModel.js";
import {
  findAllRoomsForAdmin,
  moderateRoom,
  countRoomsByStatus,
} from "../models/roomModel.js";
import { countInquiries } from "../models/inquiryModel.js";

const VALID_ROOM_STATUSES = ["pending", "approved", "rejected"];

function parseId(value, message) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError(message, 400);
  }
  return id;
}

export async function getStats(req, res) {
  const [users, rooms, inquiries] = await Promise.all([
    countUsersByRole(),
    countRoomsByStatus(),
    countInquiries(),
  ]);

  res.status(200).json({
    stats: {
      users,
      rooms,
      inquiries,
    },
  });
}

export async function getAdminRooms(req, res) {
  let status;
  if (
    req.query.status !== undefined &&
    String(req.query.status).trim() !== ""
  ) {
    const candidate = String(req.query.status).trim();
    if (!VALID_ROOM_STATUSES.includes(candidate)) {
      throw new AppError("Invalid room status filter", 400);
    }
    status = candidate;
  }

  const search =
    typeof req.query.search === "string" ? req.query.search.trim() : undefined;

  const rooms = await findAllRoomsForAdmin({ status, search });
  res.status(200).json({ rooms });
}

export async function moderateAdminRoom(req, res) {
  const roomId = parseId(req.params.id, "Invalid room id");
  const validationError = validateModeration(req.body);
  if (validationError) {
    throw new AppError(validationError, 400);
  }

  const status = req.body.status;
  const adminNote =
    typeof req.body.admin_note === "string" && req.body.admin_note.trim() !== ""
      ? req.body.admin_note.trim()
      : null;

  const room = await moderateRoom(roomId, status, adminNote);
  if (!room) {
    throw new AppError("Room not found", 404);
  }

  res.status(200).json({
    message: `Room ${status}`,
    room,
  });
}

export async function getAdminUsers(req, res) {
  const users = await findAllUsers();
  res.status(200).json({ users });
}

export async function verifyUser(req, res) {
  const userId = parseId(req.params.id, "Invalid user id");
  if (typeof req.body?.is_verified !== "boolean") {
    throw new AppError("is_verified must be a boolean", 400);
  }

  const user = await updateVerification(userId, req.body.is_verified);
  if (!user) {
    throw new AppError("User not found", 404);
  }

  res.status(200).json({
    message: "User verification updated",
    user,
  });
}
