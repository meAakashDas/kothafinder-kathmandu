import AppError from "../utils/AppError.js";
import { validateInquiry } from "../utils/validator.js";
import { findRoomById } from "../models/roomModel.js";
import {
  createInquiry as createInquiryRecord,
  findInquiryById,
  findInquiriesBySeeker,
  findInquiriesByOwner,
  updateInquiryStatus,
} from "../models/inquiryModel.js";

function parseId(value, message) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError(message, 400);
  }
  return id;
}

export async function createInquiry(req, res) {
  const validationError = validateInquiry(req.body);
  if (validationError) {
    throw new AppError(validationError, 400);
  }

  const roomId = parseId(req.body?.room_id, "Invalid room id");
  const room = await findRoomById(roomId);

  if (!room || room.status !== "approved") {
    throw new AppError("Room not found", 404);
  }

  if (room.is_available !== true) {
    throw new AppError("This room is currently unavailable", 400);
  }

  if (room.owner_id === req.userId) {
    throw new AppError("You cannot send an inquiry for your own room", 400);
  }

  const preferredVisitDate =
    typeof req.body.preferred_visit_date === "string" &&
    req.body.preferred_visit_date.trim() !== ""
      ? req.body.preferred_visit_date.trim()
      : null;

  const inquiry = await createInquiryRecord({
    room_id: roomId,
    seeker_id: req.userId,
    owner_id: room.owner_id,
    message: req.body.message.trim(),
    preferred_visit_date: preferredVisitDate,
  });

  res.status(201).json({
    message: "Viewing request sent",
    inquiry,
  });
}

export async function getSentInquiries(req, res) {
  const inquiries = await findInquiriesBySeeker(req.userId);
  res.status(200).json({ inquiries });
}

export async function getReceivedInquiries(req, res) {
  const inquiries = await findInquiriesByOwner(req.userId);
  res.status(200).json({ inquiries });
}

export async function respondToInquiry(req, res) {
  const inquiryId = parseId(req.params.id, "Invalid inquiry id");
  const inquiry = await findInquiryById(inquiryId);

  if (!inquiry) {
    throw new AppError("Inquiry not found", 404);
  }

  if (inquiry.owner_id !== req.userId && req.userRole !== "admin") {
    throw new AppError(
      "You do not have permission to update this inquiry",
      403
    );
  }

  const status = req.body?.status;
  if (status !== "accepted" && status !== "declined") {
    throw new AppError("Status must be accepted or declined", 400);
  }

  let ownerReply = null;
  if (req.body?.owner_reply !== undefined && req.body?.owner_reply !== null) {
    if (typeof req.body.owner_reply !== "string") {
      throw new AppError("Owner reply must be a string", 400);
    }
    const trimmedReply = req.body.owner_reply.trim();
    if (trimmedReply.length > 500) {
      throw new AppError("Owner reply must not exceed 500 characters", 400);
    }
    ownerReply = trimmedReply || null;
  }

  const updated = await updateInquiryStatus(inquiryId, status, ownerReply);

  res.status(200).json({
    message: "Inquiry updated",
    inquiry: updated,
  });
}
