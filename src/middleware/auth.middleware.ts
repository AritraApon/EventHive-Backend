import {type Request, type Response, type NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

export const authMiddleware = (req: Request, _res: Response, next: NextFunction) => {
  try {
    const header = req.headers.authorization;

    if (!header) {
      throw new AppError(401, "Unauthorized: No token provided");
    }

    const token = header.startsWith("Bearer ") ? header.slice(7) : header;

    const decoded = jwt.verify(token, env.JWT_SECRET) as {
      id: number;
      role: "attendee" | "organizer";
    };

    (req as any).user = { id: decoded.id, role: decoded.role };
    next();
  } catch (err) {
    if (err instanceof AppError) return next(err);
    next(new AppError(401, "Unauthorized: Invalid or expired token"));
  }
};

export const roleGuard = (...allowedRoles: ("attendee" | "organizer")[]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!(req as any).user) {
      return next(new AppError(401, "Unauthorized"));
    }
    if (!allowedRoles.includes((req as any).user.role)) {
      return next(new AppError(403, "Forbidden: Insufficient permissions"));
    }
    next();
  };
};