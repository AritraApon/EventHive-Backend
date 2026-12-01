import { Router } from "express";
import * as bookingController from "./booking.controller.js";
import { authMiddleware, roleGuard } from "../../middleware/auth.middleware.js";

const router = Router();

router.post(
  "/",
  authMiddleware,
  roleGuard("attendee", "organizer"),
  bookingController.bookEvent
);

router.get("/", authMiddleware, bookingController.getUserBookings);

router.patch("/:id/cancel", authMiddleware, bookingController.cancelBooking);

export default router;