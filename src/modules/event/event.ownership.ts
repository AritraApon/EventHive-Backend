import {type Request, type Response,type NextFunction } from "express";
import { pool } from "../../config/db.js";
import { AppError } from "../../utils/AppError.js";

export const requireEventOwner = async (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) throw new AppError(400, "Invalid event id");

    const result = await pool.query("SELECT organizer_id FROM events WHERE id = $1", [id]);
    if (result.rows.length === 0) throw new AppError(404, "Event not found");

    if (result.rows[0].organizer_id !== (req as any).user.id) {
      throw new AppError(403, "Forbidden: You do not own this event");
    }

    next();
  } catch (err) {
    next(err);
  }
};