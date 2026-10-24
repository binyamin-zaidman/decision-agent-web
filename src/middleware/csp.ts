import type { Request, Response, NextFunction } from "express";
import { randomBytes } from "node:crypto";


export function exposeNonceToken(req: Request, res: Response, next: NextFunction) {
  res.locals.cspNonce = randomBytes(32).toString("hex")
  next();
}