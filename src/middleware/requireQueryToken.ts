import type { Request, Response, NextFunction } from "express";

// Guards GET routes that carry a `?token=` link (verify-email, reset-password,
// invite accept): rejects a missing/malformed token before the controller runs.
export function requireQueryToken(req: Request, res: Response, next: NextFunction) {
  const token = req.query.token;
  if (typeof token !== "string" || !token) {
    return res.status(400).render("message", { code: "INVALID_LINK" });
  }
  next();
}
