import AppError from "../utils/AppError.js";
import { findRoomById } from "../models/roomModel.js";
import {
  saveRoom as saveRoomRecord,
  unsaveRoom as unsaveRoomRecord,
  getSavedRoomsByUser,
} from "../models/savedRoomModel.js";

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid room id", 400);
  }
  return id;
}

export async function getSavedRooms(req, res) {
  const rooms = await getSavedRoomsByUser(req.userId);
  res.status(200).json({ rooms });
}

export async function saveRoom(req, res) {
  const roomId = parseId(req.params.roomId);
  const room = await findRoomById(roomId);

  if (!room || room.status !== "approved") {
    throw new AppError("Room not found", 404);
  }

  await saveRoomRecord(req.userId, roomId);

  res.status(201).json({
    message: "Room saved",
    room_id: roomId,
  });
}

export async function unsaveRoom(req, res) {
  const roomId = parseId(req.params.roomId);
  await unsaveRoomRecord(req.userId, roomId);

  res.status(200).json({
    message: "Room removed from saved list",
    room_id: roomId,
  });
}
