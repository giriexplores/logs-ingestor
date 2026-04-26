import { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError";

interface NormalizedLogInput {
  level: string;
  message: string;
  resourceId: string;
  timestamp: Date;
  traceId: string;
  spanId: string;
  commit: string;
  metadata: Record<string, unknown>;
}

const normalizeStringField = (value: unknown, fieldName: string): string => {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new AppError(`Invalid or missing field: ${fieldName}`, 400);
  }

  return value.trim();
};

const normalizeLog = (input: unknown): NormalizedLogInput => {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    throw new AppError("Each log entry must be a JSON object.", 400);
  }

  const raw = input as Record<string, unknown>;

  const level = normalizeStringField(raw.level, "level");
  const message = normalizeStringField(raw.message, "message");
  const resourceId = normalizeStringField(raw.resourceId, "resourceId");
  const traceId = normalizeStringField(raw.traceId, "traceId");
  const spanId = normalizeStringField(raw.spanId, "spanId");
  const commit = normalizeStringField(raw.commit, "commit");

  const rawTimestamp = normalizeStringField(raw.timestamp, "timestamp");
  const timestamp = new Date(rawTimestamp);

  if (Number.isNaN(timestamp.getTime())) {
    throw new AppError("Invalid timestamp. Use ISO-8601 format.", 400);
  }

  const metadata: Record<string, unknown> = {};

  if (raw.metadata !== undefined) {
    if (typeof raw.metadata !== "object" || raw.metadata === null || Array.isArray(raw.metadata)) {
      throw new AppError("metadata must be an object.", 400);
    }

    Object.assign(metadata, raw.metadata as Record<string, unknown>);
  }

  if (metadata.parentResourceId !== undefined && typeof metadata.parentResourceId !== "string") {
    throw new AppError("metadata.parentResourceId must be a string when provided.", 400);
  }

  return {
    level,
    message,
    resourceId,
    timestamp,
    traceId,
    spanId,
    commit,
    metadata
  };
};

export const validateLogMiddleware = (req: Request, _res: Response, next: NextFunction): void => {
  try {
    const inputLogs = Array.isArray(req.body) ? req.body : [req.body];

    if (inputLogs.length === 0) {
      next(new AppError("Request body must include at least one log object.", 400));
      return;
    }

    const normalizedLogs = inputLogs.map((entry) => normalizeLog(entry));

    // Keep controller thin by passing pre-validated and normalized payload.
    req.body = normalizedLogs;
    next();
  } catch (error) {
    next(error);
  }
};
