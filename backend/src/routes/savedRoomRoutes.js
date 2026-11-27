import { Router } from "express";
import {
  getSavedRooms,
  saveRoom,
  unsaveRoom,
} from "../controllers/savedRoomController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect);

router.get("/", getSavedRooms);
router.post("/:roomId", saveRoom);
router.delete("/:roomId", unsaveRoom);

export default router;
