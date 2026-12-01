import { pool } from "../../config/db.js";
import { AppError } from "../../utils/AppError.js";
import type { BookingRow, BookingWithEvent, CreateBookingInput } from "./booking.interface.js";



export const bookEvent = async (
  data: CreateBookingInput,
  attendeeId: number
): Promise<BookingRow> => {
  const { event_id, tickets_booked } = data;
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const eventResult = await client.query(
      "SELECT * FROM events WHERE id = $1 FOR UPDATE",
      [event_id]
    );

    if (eventResult.rows.length === 0) {
      throw new AppError(404, "Event not found");
    }

    const event = eventResult.rows[0];

    if (event.organizer_id === attendeeId) {
      throw new AppError(403, "Organizers cannot book their own events");
    }

    if (new Date(event.date) < new Date()) {
      throw new AppError(400, "Event date has already passed");
    }

    if (event.available_seats < tickets_booked) {
      throw new AppError(400, "Insufficient available seats for this event");
    }

    const totalPrice = Number(event.price) * tickets_booked;

    await client.query(
      "UPDATE events SET available_seats = available_seats - $1, updated_at = NOW() WHERE id = $2",
      [tickets_booked, event_id]
    );

    const bookingResult = await client.query(
      `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
       VALUES ($1, $2, $3, $4, 'confirmed')
       RETURNING *`,
      [event_id, attendeeId, tickets_booked, totalPrice]
    );

    await client.query("COMMIT");
    return bookingResult.rows[0];
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};

export const getUserBookings = async (userId: number): Promise<BookingWithEvent[]> => {
  const result = await pool.query(
    `SELECT b.*, e.id AS e_id, e.title AS e_title, e.date AS e_date, e.location AS e_location
     FROM bookings b
     JOIN events e ON b.event_id = e.id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC`,
    [userId]
  );

  return result.rows.map((row) => ({
    id: row.id,
    event: {
      id: row.e_id,
      title: row.e_title,
      date: row.e_date,
      location: row.e_location,
    },
    tickets_booked: row.tickets_booked,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at,
  }));
};

export const cancelBooking = async (
  bookingId: number,
  userId: number
): Promise<BookingRow> => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const bookingResult = await client.query(
      "SELECT * FROM bookings WHERE id = $1 FOR UPDATE",
      [bookingId]
    );

    if (bookingResult.rows.length === 0) {
      throw new AppError(404, "Booking not found");
    }

    const booking = bookingResult.rows[0];

    if (booking.attendee_id !== userId) {
      throw new AppError(403, "Forbidden: Booking belongs to another user");
    }

    if (booking.status === "cancelled") {
      throw new AppError(409, "Booking already cancelled");
    }

    const eventResult = await client.query(
      "SELECT * FROM events WHERE id = $1 FOR UPDATE",
      [booking.event_id]
    );
    const event = eventResult.rows[0];

    if (new Date(event.date) < new Date()) {
      throw new AppError(400, "Event date has already passed");
    }

    await client.query(
      "UPDATE bookings SET status = 'cancelled', updated_at = NOW() WHERE id = $1",
      [bookingId]
    );

    await client.query(
      "UPDATE events SET available_seats = available_seats + $1, updated_at = NOW() WHERE id = $2",
      [booking.tickets_booked, booking.event_id]
    );

    await client.query("COMMIT");

    const updated = await pool.query("SELECT * FROM bookings WHERE id = $1", [bookingId]);
    return updated.rows[0];
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};