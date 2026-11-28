import { Router } from "express";
import {
  createInquiry,
  getSentInquiries,
  getReceivedInquiries,
  respondToInquiry,
} from "../controllers/inquiryController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect);

router.post("/", authorizeRoles("seeker", "admin"), createInquiry);
router.get("/sent", getSentInquiries);
router.get("/received", authorizeRoles("owner", "admin"), getReceivedInquiries);
router.patch("/:id", authorizeRoles("owner", "admin"), respondToInquiry);

export default router;
