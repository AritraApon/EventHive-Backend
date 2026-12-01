import { Router } from "express";
import * as eventController from "./event.controller.js";
import { authMiddleware, roleGuard } from "../../middleware/auth.middleware.js";
import { requireEventOwner } from "./event.ownership.js";

const router = Router();

router.post(
  "/",
  authMiddleware,
  roleGuard("organizer"),
  eventController.createEvent
);

router.patch(
  "/:id",
  authMiddleware,
  roleGuard("organizer"),
  requireEventOwner,
  eventController.updateEvent
);

router.delete(
  "/:id",
  authMiddleware,
  roleGuard("organizer"),
  requireEventOwner,
  eventController.deleteEvent
)

router.get("/", eventController.getAllEvents);

router.get("/:id", eventController.getEventById);

export default router;