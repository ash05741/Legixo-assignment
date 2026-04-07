import { Request, Response, NextFunction } from "express";

export type UserRole = "Admin" | "Intern";

declare global {
  namespace Express {
    interface Request {
      userRole?: UserRole;
    }
  }
}

/**
 * Reads X-User-Role header and attaches it to req.userRole.
 * Defaults to "Intern" if not provided.
 */
export const roleMiddleware = (req: Request, _res: Response, next: NextFunction): void => {
  const role = req.headers["x-user-role"] as string | undefined;
  if (role === "Admin" || role === "Intern") {
    req.userRole = role;
  } else {
    req.userRole = "Intern";
  }
  next();
};

/**
 * Restricts route access to Admin role only.
 */
export const requireAdmin = (req: Request, res: Response, next: NextFunction): void => {
  if (req.userRole !== "Admin") {
    res.status(403).json({ error: "Forbidden: Admin access required" });
    return;
  }
  next();
};
