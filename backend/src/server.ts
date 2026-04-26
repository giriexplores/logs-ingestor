import "dotenv/config";
import mongoose from "mongoose";
import app from "./app";
import { logger } from "./utils/logger";

const port = Number(process.env.PORT ?? 3000);
const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  throw new Error("MONGODB_URI is required. Add it to your .env file.");
}

let server: ReturnType<typeof app.listen> | null = null;

const startServer = async (): Promise<void> => {
  await mongoose.connect(mongoUri);
  logger.info("MongoDB connected");

  server = app.listen(port, () => {
    logger.info(`Server running on port ${port}`);
  });
};

const shutdown = async (signal: string): Promise<void> => {
  logger.warn(`Received ${signal}. Starting graceful shutdown...`);

  if (server) {
    await new Promise<void>((resolve, reject) => {
      server?.close((error?: Error) => {
        if (error) {
          reject(error);
          return;
        }

        resolve();
      });
    });
  }

  await mongoose.connection.close();
  logger.info("Shutdown complete");
  process.exit(0);
};

void startServer().catch((error: Error) => {
  logger.error("Failed to start server", error);
  process.exit(1);
});

process.on("SIGINT", () => {
  void shutdown("SIGINT");
});

process.on("SIGTERM", () => {
  void shutdown("SIGTERM");
});
