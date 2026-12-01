import { pool } from "../../config/db.js";
import { AppError } from "../../utils/AppError.js";
import type { CreateEventInput, UpdateEventInput } from "./event.interface.js";

export const createEvent = async (
  data: CreateEventInput,
  organizerId: number
) => {
  const result = await pool.query(
    `INSERT INTO events
      (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
     VALUES ($1,$2,$3,$4,$5,$6,$6,$7,$8)
     RETURNING *`,
    [
      data.title,
      data.description,
      data.category,
      data.date,
      data.location,
      data.total_seats,
      data.price,
      organizerId,
    ]
  );

  return result.rows[0];
};


// get all event
export const getAllEvents = async (search?: string) => {
  if (search) {
    const result = await pool.query(
      `SELECT * FROM events
       WHERE title ILIKE  $1 OR description ILIKE $1
       ORDER BY created_at DESC`,
      [`%${search}%`]
    );
    return result.rows;
  }

  const result = await pool.query("SELECT * FROM events ORDER BY created_at DESC");
  return result.rows;
};


// get single event
export const getEventById = async (id: number) => {
  const eventResult = await pool.query("SELECT * FROM events WHERE id = $1", [id]);

  if (eventResult.rows.length === 0) {
    throw new AppError(404, "Event not found");
  }

  const event = eventResult.rows[0];

  const organizerResult = await pool.query(
    "SELECT id, name, email FROM users WHERE id = $1",
    [event.organizer_id]
  );

  return {
    ...event,
    organizer: organizerResult.rows[0],
  };
};

//update event

export const updateEvent = async (
  id: number,
  data: UpdateEventInput
) => {
  // event
  const eventResult = await pool.query("SELECT * FROM events WHERE id = $1", [id]);
  if (eventResult.rows.length === 0) {
    throw new AppError(404, "Event not found");
  }

  const updates: string[] = [];
  const values: unknown[] = [];
  let idx = 1;

  const allowed: (keyof typeof data)[] = [
    "title",
    "description",
    "category",
    "date",
    "location",
    "total_seats",
    "price",
  ];

  for (const key of allowed) {
    if (data[key] !== undefined) {
      updates.push(`${key} = $${idx}`);
      values.push(data[key]);
      idx++;
    }
  }

  if (updates.length === 0) {
    throw new AppError(400, "Validation Error", [
      { field: "body", message: "At least one field is required" },
    ]);
  }

  // seat adjustment logic
  if (data.total_seats !== undefined) {
    if (data.total_seats <= 0) {
      throw new AppError(400, "Validation Error", [
        { field: "total_seats", message: "Must be greater than 0" },
      ]);
    }

    const soldResult = await pool.query(
      `SELECT COALESCE(SUM(tickets_booked),0) AS sold
       FROM bookings WHERE event_id = $1 AND status = 'confirmed'`,
      [id]
    );
    const sold = Number(soldResult.rows[0].sold);

    const newAvailable = data.total_seats - sold;
    if (newAvailable < 0) {
      throw new AppError(400, "Total seats cannot be less than tickets sold");
    }

    updates.push(`available_seats = $${idx}`);
    values.push(newAvailable);
    idx++;
  }

  updates.push(`updated_at = NOW()`);
  values.push(id);

  const result = await pool.query(
    `UPDATE events SET ${updates.join(", ")} WHERE id = $${idx} RETURNING *`,
    values
  );

  return result.rows[0];
};


//delete Event
export const deleteEvent = async (id: number) => {
  const eventResult = await pool.query("SELECT * FROM events WHERE id = $1", [id]);
  if (eventResult.rows.length === 0) {
    throw new AppError(404, "Event not found");
  }

  const confirmed = await pool.query(
    `SELECT COUNT(*) AS c FROM bookings WHERE event_id = $1 AND status = 'confirmed'`,
    [id]
  );

  if (Number(confirmed.rows[0].c) > 0) {
    throw new AppError(400, "Event has confirmed bookings and cannot be deleted");
  }

  await pool.query("DELETE FROM events WHERE id = $1", [id]);
};