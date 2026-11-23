import type { Request, Response, NextFunction } from "express";
import z from "zod";

// Guards routes with a `:id` param: 404 for anything that is not a uuid,
// so controllers can assume req.params.id is a valid decision id.
export function validateDecisionId(req: Request, res: Response, next: NextFunction) {
  if (!z.uuid().safeParse(req.params.id).success) {
    return res.status(404).render("message", { code: "DECISION_NOT_FOUND" });
  }
  next();
}
