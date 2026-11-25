import type { Request, Response, NextFunction } from "express";

// Central safety net: any error a route did not handle itself lands here
// (Express 5 auto-forwards rejected async handlers to the 4-arg error middleware).
// Log the full detail server-side; show the user a generic page — never a stack
// trace, since a leaked stack trace is information disclosure.
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  const status = Number((err as any)?.status ?? (err as any)?.statusCode) || 500;
  if (status >= 500) console.error("[errorHandler]", err);
  if (res.headersSent) return; // response already started — can't render a new one
  const code = status < 500 ? "REQUEST_REJECTED" : "SERVER_ERROR";
  res.status(status).render("message", { code });
}
