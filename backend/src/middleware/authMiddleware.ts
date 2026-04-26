import { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError";

export type UserRole = "admin" | "user";

declare global {
  namespace Express {
    interface Request {
      role?: UserRole;
    }
  }
}

const ALLOWED_ROLES: UserRole[] = ["admin", "user"];

const parseRoleHeader = (roleHeader: string | string[] | undefined): string | undefined => {
  if (Array.isArray(roleHeader)) {
    return roleHeader[0];
  }

  return roleHeader;
};

export const authMiddleware = (req: Request, _res: Response, next: NextFunction): void => {
  const roleFromHeader = parseRoleHeader(req.headers["x-role"]);
  const fallbackRole = process.env.DEFAULT_ROLE ?? "user";
  const rawRole = (roleFromHeader ?? fallbackRole).toLowerCase().trim();

  if (!ALLOWED_ROLES.includes(rawRole as UserRole)) {
    next(new AppError("Unauthorized role. Use x-role header with 'admin' or 'user'.", 401));
    return;
  }

  req.role = rawRole as UserRole;
  next();
};

export const requireRole = (...roles: UserRole[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.role || !roles.includes(req.role)) {
      next(new AppError("Forbidden. Insufficient role permissions.", 403));
      return;
    }

    next();
  };
};
