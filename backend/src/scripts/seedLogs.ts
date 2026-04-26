import "dotenv/config";
import mongoose from "mongoose";
import { LogModel, type ILog } from "../models/Log";
import { logger } from "../utils/logger";

const mongoUri = process.env.MONGODB_URI;
const DEFAULT_COUNT = 120;

if (!mongoUri) {
  throw new Error("MONGODB_URI is required. Add it to your .env file.");
}

interface SeedOptions {
  count: number;
  clear: boolean;
}

const parseArgs = (args: string[]): SeedOptions => {
  const options: SeedOptions = {
    count: DEFAULT_COUNT,
    clear: false
  };

  for (let index = 0; index < args.length; index += 1) {

    const arg = args[index];

    if (arg === "--clear") {
      options.clear = true;
      continue;
    }

    if (arg === "--count") {
      const nextArg = args[index + 1];
      if (!nextArg) {
        throw new Error("Missing value for --count");
      }

      const parsedCount = Number.parseInt(nextArg, 10);
      if (!Number.isFinite(parsedCount) || parsedCount <= 0) {
        throw new Error("--count must be a positive integer");
      }

      options.count = parsedCount;
      index += 1;
      continue;
    }
  }

  return options;
};

const levels = ["error", "warn", "info", "debug"];
const services = ["api-gateway", "billing", "orders", "auth", "search"];
const regions = ["us-east-1", "eu-west-1", "ap-south-1"];
const messages = [
  "Failed to connect to cache",
  "Request timed out upstream",
  "Background job completed",
  "Invalid token signature",
  "Disk usage above threshold",
  "Dependency circuit breaker opened",
  "Message queued successfully",
  "Rate limit applied"
];

const randomValue = <T>(items: T[]): T => items[Math.floor(Math.random() * items.length)];

const generateCommit = (): string => Math.random().toString(16).slice(2, 9);

const generateSeedLogs = (count: number): ILog[] => {
  const baseTime = Date.now();

  return Array.from({ length: count }, (_, index) => {
    const service = randomValue(services);
    const region = randomValue(regions);

    return {
      level: randomValue(levels),
      message: `${randomValue(messages)} (${service})`,
      resourceId: `${service}-${1000 + (index % 250)}`,
      timestamp: new Date(baseTime - index * 45_000),
      traceId: `trace-${index.toString().padStart(6, "0")}`,
      spanId: `span-${Math.floor(Math.random() * 100_000).toString().padStart(5, "0")}`,
      commit: generateCommit(),
      metadata: {
        parentResourceId: `${service}-parent-${index % 20}`,
        region,
        seeded: true
      }
    };
  });
};

const run = async (): Promise<void> => {
  const options = parseArgs(process.argv.slice(2));

  await mongoose.connect(mongoUri);
  logger.info("MongoDB connected for seeding");

  if (options.clear) {
    const deleted = await LogModel.deleteMany({});
    logger.warn(`Cleared existing logs: ${deleted.deletedCount}`);
  }

  const logs = generateSeedLogs(options.count);
  await LogModel.insertMany(logs, { ordered: false });

  logger.info(`Seed complete. Inserted ${logs.length} logs.`);
  await mongoose.connection.close();
};

void run().catch(async (error: Error) => {
  logger.error("Seeding failed", error);

  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }

  process.exit(1);
});
