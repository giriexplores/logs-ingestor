import "dotenv/config";
import mongoose from "mongoose";
import app from "./app";
import { logger } from "./utils/logger";

const port = Number(process.env.PORT ?? 3000);
const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  throw new Error("MONGODB_URI is required. Add it to your .env file.");
}

mongoose
  .connect(mongoUri)
  .then(() => {
    logger.info("MongoDB connected");
    app.listen(port, () => {
      logger.info(`Server running on port ${port}`);
    });
  })
  .catch((error: Error) => {
    logger.error("Failed to start server", error);
    process.exit(1);
  });
