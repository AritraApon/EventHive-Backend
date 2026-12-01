import {type NextFunction,type Request, type Response } from "express";
import { AppError } from "../utils/AppError.js";

export const notFoundHandler = (req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
};

export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.errors && { errors: err.errors }),
    });
  }

  console.error("❌ Unexpected error:", err);
  res.status(500).json({
    success: false,
    message: "Internal Server Error",
  });
};