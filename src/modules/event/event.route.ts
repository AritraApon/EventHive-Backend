import { Router } from "express";
import * as eventController from "./event.controller.js";
import { authMiddleware, roleGuard } from "../../middleware/auth.middleware.js";

const router = Router();

router.post(
  "/",
  authMiddleware,
  roleGuard("organizer"),
  eventController.createEvent
);

router.get("/", eventController.getAllEvents);

router.get("/:id", eventController.getEventById);

export default router;