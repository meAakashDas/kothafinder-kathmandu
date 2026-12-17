import { Router } from "express";
import {
  getStats,
  getAdminRooms,
  moderateAdminRoom,
  getAdminUsers,
  verifyUser,
} from "../controllers/adminController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect, authorizeRoles("admin"));

router.get("/stats", getStats);
router.get("/rooms", getAdminRooms);
router.patch("/rooms/:id/moderate", moderateAdminRoom);
router.get("/users", getAdminUsers);
router.patch("/users/:id/verify", verifyUser);

export default router;
