import type { Request, Response, NextFunction } from "express";
import * as bookingService from "./booking.service.js";
import { AppError } from "../../utils/AppError.js";
import { type CreateBookingInput } from "./booking.interface.js";

export const bookEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { event_id, tickets_booked } = req.body as CreateBookingInput;
    const errors: { field: string; message: string }[] = [];

    if (event_id === undefined) errors.push({ field: "event_id", message: "Event id is required" });
    if (tickets_booked === undefined) errors.push({ field: "tickets_booked", message: "Tickets booked is required" });

    if (typeof event_id !== "number") errors.push({ field: "event_id", message: "Must be a number" });
    if (typeof tickets_booked !== "number" || tickets_booked <= 0) {
      errors.push({ field: "tickets_booked", message: "Must be at least 1" });
    }

    if (errors.length > 0) throw new AppError(400, "Validation Error", errors);

    const booking = await bookingService.bookEvent(
      { event_id, tickets_booked },
      (req as any).user.id
    );

    res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: booking,
    });
  } catch (err) {
    next(err);
  }
};

export const getUserBookings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const bookings = await bookingService.getUserBookings((req as any).user.id);

    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: bookings,
    });
  } catch (err) {
    next(err);
  }
};

export const cancelBooking = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) throw new AppError(400, "Invalid booking id");

    const booking = await bookingService.cancelBooking(id, (req as any).user.id);

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: booking,
    });
  } catch (err) {
    next(err);
  }
};