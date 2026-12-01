import {type Request, type Response, type NextFunction } from "express";
import * as eventService from "./event.service.js";
import { AppError } from "../../utils/AppError.js";

export const createEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
    } = req.body;

    const errors: { field: string; message: string }[] = [];

    if (!title) errors.push({ field: "title", message: "Title is required" });
    if (!description) errors.push({ field: "description", message: "Description is required" });
    if (!category) errors.push({ field: "category", message: "Category is required" });
    if (!date) errors.push({ field: "date", message: "Date is required" });
    if (!location) errors.push({ field: "location", message: "Location is required" });
    if (total_seats === undefined) errors.push({ field: "total_seats", message: "Total seats is required" });
    if (price === undefined) errors.push({ field: "price", message: "Price is required" });

    if (errors.length > 0) {
      throw new AppError(400, "Validation Error", errors);
    }

    if (typeof total_seats !== "number" || total_seats <= 0) {
      throw new AppError(400, "Validation Error", [
        { field: "total_seats", message: "Must be greater than 0" },
      ]);
    }

    if (typeof price !== "number" || price < 0) {
      throw new AppError(400, "Validation Error", [
        { field: "price", message: "Must be 0 or greater" },
      ]);
    }

    const event = await eventService.createEvent(
      { title, description, category, date, location, total_seats, price },
      (req as any).user.id
    );

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: event,
    });
  } catch (err) {
    next(err);
  }
};

export const getAllEvents = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const search = req.query.search as string | undefined;
    const events = await eventService.getAllEvents(search);

    res.status(200).json({
      success: true,
      message: "Events retrieved successfully",
      data: events,
    });
  } catch (err) {
    next(err);
  }
};

export const getEventById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      throw new AppError(400, "Invalid event id");
    }

    const event = await eventService.getEventById(id);

    res.status(200).json({
      success: true,
      message: "Event retrieved successfully",
      data: event,
    });
  } catch (err) {
    next(err);
  }
};

export const updateEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      throw new AppError(400, "Invalid event id");
    }

    const data = req.body;

    if (typeof data.total_seats !== "undefined" &&
        (typeof data.total_seats !== "number" || data.total_seats <= 0)) {
      throw new AppError(400, "Validation Error", [
        { field: "total_seats", message: "Must be greater than 0" },
      ]);
    }

    if (typeof data.price !== "undefined" &&
        (typeof data.price !== "number" || data.price < 0)) {
      throw new AppError(400, "Validation Error", [
        { field: "price", message: "Must be 0 or greater" },
      ]);
    }

    const event = await eventService.updateEvent(id, data);

    res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data: event,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      throw new AppError(400, "Invalid event id");
    }

    await eventService.deleteEvent(id);

    res.status(200).json({
      success: true,
      message: "Event deleted successfully",
      data: null,
    });
  } catch (err) {
    next(err);
  }
};