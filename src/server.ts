import type {} from "./types/express.js";
import app from "./app.js";
import { env } from "./config/env.js";
import { initDB } from "./config/db.js";


if (!process.env.VERCEL) {
  const start = async () => {
    await initDB();
    app.listen(env.PORT, () => console.log(`Server running on port ${env.PORT}`));
  };
  start();
}


export default app;