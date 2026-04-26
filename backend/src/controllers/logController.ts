import { NextFunction, Request, Response } from "express";
import { LogInput, ingestLogs, searchLogs } from "../services/logService";
import { SearchFilters } from "../utils/queryBuilder";

const readString = (value: unknown): string | undefined => {
  if (typeof value !== "string") {
    return undefined;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
};

const readDate = (value: unknown): Date | undefined => {
  const dateText = readString(value);

  if (!dateText) {
    return undefined;
  }

  const date = new Date(dateText);
  return Number.isNaN(date.getTime()) ? undefined : date;
};

/**
 * POST /logs
 * Ingest one or many logs.
 * Requires x-role: admin.
 */
export const ingestLogsController = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const logs = req.body as LogInput[];
    const result = await ingestLogs(logs);

    res.status(201).json({
      success: true,
      ...result
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /search
 * Query logs with combined filters, text search, time range, and pagination.
 */
export const searchLogsController = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const filters: SearchFilters = {
      level: readString(req.query.level),
      message: readString(req.query.message),
      resourceId: readString(req.query.resourceId),
      traceId: readString(req.query.traceId),
      spanId: readString(req.query.spanId),
      commit: readString(req.query.commit),
      parentResourceId: readString(req.query.parentResourceId),
      startTime: readDate(req.query.startTime),
      endTime: readDate(req.query.endTime)
    };

    const page = readString(req.query.page) ? Number(req.query.page) : undefined;
    const limit = readString(req.query.limit) ? Number(req.query.limit) : undefined;

    const result = await searchLogs(filters, page, limit);

    res.status(200).json({
      success: true,
      ...result
    });
  } catch (error) {
    next(error);
  }
};
