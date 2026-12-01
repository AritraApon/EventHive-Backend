import express, {type Application, type Request,  type Response } from "express";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware.js";

const app: Application = express();

app.use(express.json());

app.get("/", (_req: Request, res: Response) => {
  res.json({ success: true, message: "EventHive API is running" });
});

// routes এখানে পরে যোগ হবে

app.use(notFoundHandler);   // সব route-এর পরে
app.use(errorHandler);      // একদম শেষে

export default app;