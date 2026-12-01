import express, {type Application, type Request,  type Response } from "express";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware.js";
import authRouter from "./modules/auth/auth.route.js";

const app: Application = express();

app.use(express.json());

app.get("/", (_req: Request, res: Response) => {
  res.json({ success: true, message: "EventHive API is running" });
});


app.use("/api/v1/auth", authRouter);

app.use(notFoundHandler);
app.use(errorHandler);


export default app;