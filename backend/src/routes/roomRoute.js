import { Router } from "express";
import {
  getPublicRooms,
  getMyRooms,
  getRoomById,
  createRoom,
  updateRoom,
  toggleRoomAvailability,
  deleteRoom,
} from "../controllers/roomController.js";
import {
  protect,
  optionalAuth,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", optionalAuth, getPublicRooms);
router.get("/my", protect, authorizeRoles("owner", "admin"), getMyRooms);
router.get("/:id", optionalAuth, getRoomById);

router.post("/", protect, authorizeRoles("owner", "admin"), createRoom);
router.put("/:id", protect, authorizeRoles("owner", "admin"), updateRoom);
router.patch(
  "/:id/availability",
  protect,
  authorizeRoles("owner", "admin"),
  toggleRoomAvailability
);
router.delete("/:id", protect, authorizeRoles("owner", "admin"), deleteRoom);

export default router;
