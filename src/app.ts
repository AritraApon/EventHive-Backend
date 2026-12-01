import express, {type Application, type Request,  type Response } from "express";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware.js";
import authRouter from "./modules/auth/auth.route.js";
import eventRouter from './modules/event/event.route.js'
import bookingRouter from './modules/booking/booking.route.js'

const app: Application = express();

app.use(express.json());

app.get("/", (_req: Request, res: Response) => {
  res.json({ success: true, message: "EventHive API is running" });
});


app.use("/api/v1/auth", authRouter);
app.use("/api/v1/events", eventRouter);

app.use("/api/v1/bookings", bookingRouter);

app.use(notFoundHandler);
app.use(errorHandler);


export default app;