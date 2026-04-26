type LogLevel = "info" | "warn" | "error";

const writeLog = (level: LogLevel, message: string, meta?: unknown): void => {
  const timestamp = new Date().toISOString();

  if (meta !== undefined) {
    console[level](`[${timestamp}] [${level.toUpperCase()}] ${message}`, meta);
    return;
  }

  console[level](`[${timestamp}] [${level.toUpperCase()}] ${message}`);
};

export const logger = {
  info: (message: string, meta?: unknown): void => writeLog("info", message, meta),
  warn: (message: string, meta?: unknown): void => writeLog("warn", message, meta),
  error: (message: string, meta?: unknown): void => writeLog("error", message, meta)
};
