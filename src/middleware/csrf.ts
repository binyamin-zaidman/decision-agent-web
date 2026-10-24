import { csrfSync } from "csrf-sync";
import type { Request, Response, NextFunction } from "express";

export const { generateToken, csrfSynchronisedProtection } = csrfSync({
  getTokenFromRequest: (req) => req.body?._csrf // ← HTML form, לא header
});

export function exposeCsrfToken(req: Request, res: Response, next: NextFunction) {
  res.locals.csrfToken = generateToken(req);
  next();
}