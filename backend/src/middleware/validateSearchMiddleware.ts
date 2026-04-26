import { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError";

const parsePositiveInteger = (value: string, fieldName: string): number => {
  const parsed = Number(value);

  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new AppError(`${fieldName} must be a positive integer.`, 400);
  }

  return parsed;
};

const validateDateString = (value: string, fieldName: string): Date => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new AppError(`${fieldName} must be a valid date string.`, 400);
  }

  return date;
};

export const validateSearchMiddleware = (req: Request, _res: Response, next: NextFunction): void => {
  try {
    const maxPageSize = Number(process.env.MAX_PAGE_SIZE ?? 100);

    if (typeof req.query.page === "string") {
      parsePositiveInteger(req.query.page, "page");
    }

    if (typeof req.query.limit === "string") {
      const limit = parsePositiveInteger(req.query.limit, "limit");

      if (limit > maxPageSize) {
        throw new AppError(`limit cannot be more than ${maxPageSize}.`, 400);
      }
    }

    let start: Date | undefined;
    let end: Date | undefined;

    if (typeof req.query.startTime === "string") {
      start = validateDateString(req.query.startTime, "startTime");
    }

    if (typeof req.query.endTime === "string") {
      end = validateDateString(req.query.endTime, "endTime");
    }

    if (start && end && start > end) {
      throw new AppError("startTime cannot be later than endTime.", 400);
    }

    next();
  } catch (error) {
    next(error);
  }
};
