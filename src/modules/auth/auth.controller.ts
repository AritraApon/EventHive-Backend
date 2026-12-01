import {type Request,type Response, type NextFunction } from "express";
import * as authService from "./auth.service.js";
import { AppError } from "../../utils/AppError.js";

export const signup = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, email, password, role } = req.body;

    const errors: { field: string; message: string }[] = [];

    if (!name) errors.push({ field: "name", message: "Name is required" });
    if (!email) errors.push({ field: "email", message: "Email is required" });
    if (!password) errors.push({ field: "password", message: "Password is required" });

    const finalRole = role ?? "attendee";
    if (finalRole !== "attendee" && finalRole !== "organizer") {
      errors.push({ field: "role", message: "Role must be attendee or organizer" });
    }

    if (errors.length > 0) {
      throw new AppError(400, "Validation Error", errors);
    }

    const user = await authService.signup(name, email, password, finalRole);

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: user,
    });
  } catch (err) {
    next(err);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;

    const errors: { field: string; message: string }[] = [];
    if (!email) errors.push({ field: "email", message: "Email is required" });
    if (!password) errors.push({ field: "password", message: "Password is required" });

    if (errors.length > 0) {
      throw new AppError(400, "Validation Error", errors);
    }

    const result = await authService.login(email, password);

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (err) {
    next(err);
  }
};